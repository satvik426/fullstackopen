import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BlogForm from './BlogForm'

test('<BlogForm /> calls createBlog with right details when submitted', async () => {
  const createBlog = vi.fn()
  const user = userEvent.setup()

  render(<BlogForm createBlog={createBlog} />)

  const titleInput = screen.getByPlaceholderText('write blog title here')
  const authorInput = screen.getByPlaceholderText('write blog author here')
  const urlInput = screen.getByPlaceholderText('write blog url here')
  const submitButton = screen.getByRole('button', { name: 'create' })

  await user.type(titleInput, 'Testing forms in React')
  await user.type(authorInput, 'Satvik')
  await user.type(urlInput, 'https://example.com/react-forms')
  await user.click(submitButton)

  expect(createBlog.mock.calls).toHaveLength(1)
  expect(createBlog.mock.calls[0][0]).toEqual({
    title: 'Testing forms in React',
    author: 'Satvik',
    url: 'https://example.com/react-forms',
  })
})
