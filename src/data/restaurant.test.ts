/** Guards the file the owner edits. Every failure names the entry that needs fixing. */
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  branches,
  categories,
  dishById,
  dishes,
  featuredPromo,
  promoCodes,
  restaurant,
  zones,
} from './restaurant'

const duplicates = (ids: string[]) => ids.filter((id, index) => ids.indexOf(id) !== index)

/** Bundled files that an image refers to but that are not in public/. */
function missingFiles(image: { src: string; srcSet?: string }): string[] {
  const paths = [
    image.src,
    ...(image.srcSet ?? '').split(',').map((part) => part.trim().split(' ')[0]!),
  ]
  return paths.filter(
    (path) =>
      path &&
      !/^(https?:|data:)/.test(path) &&
      !existsSync(resolve('public', path.replace(/^\//, ''))),
  )
}

describe('restaurant data', () => {
  it('has unique ids', () => {
    for (const list of [dishes, categories, zones, branches]) {
      expect(duplicates(list.map((entry) => entry.id))).toEqual([])
    }
    expect(duplicates(promoCodes.map((promo) => promo.code))).toEqual([])
  })

  it('has ids that work in a link', () => {
    expect(dishes.map((dish) => dish.id).filter((id) => !/^[a-z0-9-]+$/.test(id))).toEqual([])
  })

  it('has a valid accent, opening hours and at least one branch', () => {
    expect(restaurant.accent).toMatch(/^#[0-9a-f]{6}$/i)
    expect(restaurant.hours.open).toMatch(/^\d{2}:\d{2}$/)
    expect(restaurant.hours.close).toMatch(/^\d{2}:\d{2}$/)
    expect(branches.length).toBeGreaterThan(0)
  })

  it('writes promo codes in capitals and features one that exists', () => {
    for (const promo of promoCodes) expect(promo.code).toBe(promo.code.toUpperCase())
    expect(promoCodes.map((promo) => promo.code)).toContain(featuredPromo)
  })

  it('has a photo file for the hero and points it at a real dish', () => {
    expect(missingFiles(restaurant.hero.image)).toEqual([])
    expect(dishById.has(restaurant.hero.dishId)).toBe(true)
  })

  it('fills every category', () => {
    for (const category of categories) {
      expect(
        dishes.some((dish) => dish.category === category.id),
        category.id,
      ).toBe(true)
    }
  })

  it.each(dishes.map((dish) => [dish.id, dish] as const))('%s is valid', (_id, dish) => {
    expect(
      categories.some((category) => category.id === dish.category),
      'category',
    ).toBe(true)
    expect(Number.isInteger(dish.price) && dish.price > 0, 'price').toBe(true)
    if (dish.oldPrice) expect(dish.oldPrice, 'oldPrice').toBeGreaterThan(dish.price)
    expect(missingFiles(dish.image), 'photo').toEqual([])
    for (const id of dish.pairsWith ?? []) expect(dishById.has(id), `pairsWith: ${id}`).toBe(true)

    const groups = dish.optionGroups ?? []
    expect(duplicates(groups.map((group) => group.id)), 'option groups').toEqual([])
    for (const group of groups) {
      const ids = group.options.map((option) => option.id)
      expect(ids.length, group.id).toBeGreaterThan(0)
      expect(duplicates(ids), group.id).toEqual([])
      if (group.type === 'single' && group.defaultId)
        expect(ids, group.id).toContain(group.defaultId)
      const cheapest = Math.min(...group.options.map((option) => option.price ?? 0))
      expect(dish.price + cheapest, `${group.id} price`).toBeGreaterThan(0)
    }
  })
})
