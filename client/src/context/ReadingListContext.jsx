import {
  createContext,
  useContext,
  useEffect,
  useReducer,
} from 'react'

const ReadingListContext = createContext(null)

const STORAGE_KEY = 'library-reading-list'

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

function loadReadingList() {
  try {
    const savedList = localStorage.getItem(STORAGE_KEY)

    if (!savedList) {
      return []
    }

    const parsedList = JSON.parse(savedList)

    if (!Array.isArray(parsedList)) {
      return []
    }

    return parsedList.filter(
      (book) =>
        book &&
        typeof book === 'object' &&
        book.id !== undefined &&
        book.id !== null,
    )
  } catch {
    return []
  }
}

export function ReadingListProvider({ children }) {
  const [readingList, dispatch] = useReducer(
    readingListReducer,
    undefined,
    loadReadingList,
  )

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(readingList),
      )
    } catch {
      // The application can still work without browser storage.
    }
  }, [readingList])

  return (
    <ReadingListContext.Provider
      value={{ readingList, dispatch }}
    >
      {children}
    </ReadingListContext.Provider>
  )
}

export function useReadingList() {
  const context = useContext(ReadingListContext)

  if (!context) {
    throw new Error(
      'useReadingList must be used inside ReadingListProvider.',
    )
  }

  return context
}