import { useEffect } from 'react'

/** Sets the browser tab title, which screen readers also use to tell pages apart. */
export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = `${title} | Vazhipadu Booking`
  }, [title])
}
