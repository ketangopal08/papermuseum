// One address per page: /about/ permanently redirects (301) to /about, keeping
// any ?query. Only for GET and HEAD, so API calls (POST) are never redirected.
export default defineEventHandler((event) => {
  if (event.method !== 'GET' && event.method !== 'HEAD') return
  const [path, query] = splitOnce(event.path, '?')
  if (path.length > 1 && path.endsWith('/')) {
    const target = path.replace(/\/+$/, '') || '/'
    return sendRedirect(event, query === undefined ? target : `${target}?${query}`, 301)
  }
})

function splitOnce(s: string, sep: string): [string, string | undefined] {
  const i = s.indexOf(sep)
  return i === -1 ? [s, undefined] : [s.slice(0, i), s.slice(i + 1)]
}
