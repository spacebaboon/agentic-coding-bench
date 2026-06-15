import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'
import { resetStore } from '../api/eventApi'

afterEach(() => {
  cleanup()
  resetStore()
})
