import {
  useEffect,
  useReducer,
} from 'react'
import ReadingListContext from './reading-list-context'
import { readingListReducer } from './reading-list-reducer'

const STORAGE_KEY = 'library-reading-list'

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

function ReadingListProvider({ children }) {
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
      return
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

export { ReadingListProvider }