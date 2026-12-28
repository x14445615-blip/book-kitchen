import type { CategoryId, Dish } from '../types'

/** Takes one dish per category in turn, so a short list does not show four burgers in a row. */
export function mixCategories(list: Dish[]): Dish[] {
  const taken = new Map<CategoryId, number>()
  const turns = list.map((dish) => {
    const turn = taken.get(dish.category) ?? 0
    taken.set(dish.category, turn + 1)
    return { dish, turn }
  })
  return turns.toSorted((a, b) => a.turn - b.turn).map(({ dish }) => dish)
}
