import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BlogView from './BlogView'

const sampleBlog = {
  id: '123',
  title: 'Component testing is done with react-testing-library',
  author: 'Satvik',
  url: 'https://example.com/testing',
  likes: 4,
  user: {
    username: 'satvik',
    name: 'Satvik',
  },
}

describe('<BlogView />', () => {
  test('unauthenticated user sees blog details but neither like nor remove button', () => {
    render(
      <BlogView
        blog={sampleBlog}
        user={null}
        onLike={vi.fn()}
        onDelete={vi.fn()}
      />
    )

    expect(
      screen.getByText(/Component testing is done with react-testing-library/)
    ).toBeInTheDocument()
    expect(screen.getByText('https://example.com/testing')).toBeInTheDocument()
    expect(screen.getByText('4 likes')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'like' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'remove' })).toBeNull()
  })

  test('authenticated non-creator sees like button but not remove button', async () => {
    const user = userEvent.setup()
    const mockLike = vi.fn()

    render(
      <BlogView
        blog={sampleBlog}
        user={{ username: 'other', name: 'Other User' }}
        onLike={mockLike}
        onDelete={vi.fn()}
      />
    )

    const likeButton = screen.getByRole('button', { name: 'like' })
    expect(likeButton).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'remove' })).toBeNull()

    await user.click(likeButton)
    await user.click(likeButton)
    expect(mockLike.mock.calls).toHaveLength(2)
  })

  test('creator sees both like and remove buttons', () => {
    render(
      <BlogView
        blog={sampleBlog}
        user={{ username: 'satvik', name: 'Satvik' }}
        onLike={vi.fn()}
        onDelete={vi.fn()}
      />
    )

    expect(screen.getByRole('button', { name: 'like' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'remove' })).toBeInTheDocument()
  })
})
