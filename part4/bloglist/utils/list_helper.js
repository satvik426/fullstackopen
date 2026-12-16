const dummy = () => {
  return 1
}

const totalLikes = (blogs) => {
  return blogs.reduce((sum, blog) => sum + (blog.likes || 0), 0)
}

const favoriteBlog = (blogs) => {
  if (blogs.length === 0) {
    return null
  }

  return blogs.reduce((best, current) =>
    current.likes > best.likes ? current : best
  )
}

const mostBlogs = (blogs) => {
  if (blogs.length === 0) {
    return null
  }

  const counts = new Map()
  for (const blog of blogs) {
    counts.set(blog.author, (counts.get(blog.author) || 0) + 1)
  }

  let topAuthor = null
  let maxCount = 0
  for (const [author, count] of counts.entries()) {
    if (count > maxCount) {
      topAuthor = author
      maxCount = count
    }
  }

  return { author: topAuthor, blogs: maxCount }
}

const mostLikes = (blogs) => {
  if (blogs.length === 0) {
    return null
  }

  const totals = new Map()
  for (const blog of blogs) {
    totals.set(blog.author, (totals.get(blog.author) || 0) + (blog.likes || 0))
  }

  let topAuthor = null
  let maxLikes = -1
  for (const [author, likes] of totals.entries()) {
    if (likes > maxLikes) {
      topAuthor = author
      maxLikes = likes
    }
  }

  return { author: topAuthor, likes: maxLikes }
}

export default {
  dummy,
  totalLikes,
  favoriteBlog,
  mostBlogs,
  mostLikes,
}
