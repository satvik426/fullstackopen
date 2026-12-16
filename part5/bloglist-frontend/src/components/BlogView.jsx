import { Button, Card, CardActions, CardContent, Link as MuiLink, Typography } from '@mui/material'

const BlogView = ({ blog, user, onLike, onDelete }) => {
  if (!blog) {
    return null
  }

  const isCreator =
    Boolean(user) &&
    Boolean(blog.user) &&
    (blog.user.username === user.username || blog.user === user.username)

  return (
    <Card sx={{ mt: 3, maxWidth: 640 }}>
      <CardContent>
        <Typography variant="h5" gutterBottom>
          {blog.title} {blog.author ? `by ${blog.author}` : ''}
        </Typography>
        <Typography variant="body1" sx={{ mb: 1 }}>
          <MuiLink href={blog.url} target="_blank" rel="noreferrer">
            {blog.url}
          </MuiLink>
        </Typography>
        <Typography variant="body1" sx={{ mb: 1 }}>
          {blog.likes} likes
        </Typography>
        {blog.user && (
          <Typography variant="body2" color="text.secondary">
            added by {blog.user.name || blog.user.username}
          </Typography>
        )}
      </CardContent>
      <CardActions sx={{ px: 2, pb: 2 }}>
        {user && (
          <Button variant="contained" size="small" onClick={() => onLike(blog)}>
            like
          </Button>
        )}
        {isCreator && (
          <Button
            variant="outlined"
            color="error"
            size="small"
            onClick={() => onDelete(blog)}
          >
            remove
          </Button>
        )}
      </CardActions>
    </Card>
  )
}

export default BlogView
