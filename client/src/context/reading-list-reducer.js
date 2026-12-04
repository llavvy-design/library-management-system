export function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK': {
      const book = action.payload

      if (!book || book.id === undefined || book.id === null) {
        return state
      }

      const alreadyExists = state.some(
        (savedBook) => savedBook.id === book.id,
      )

      if (alreadyExists) {
        return state
      }

      return [...state, book]
    }

    case 'REMOVE_BOOK':
      return state.filter(
        (book) => book.id !== action.payload,
      )

    case 'CLEAR_LIST':
      return []

    default:
      return state
  }
}