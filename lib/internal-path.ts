export function internalPath(path?: string | null) {
  const value = path?.trim()
  return value?.startsWith('/') && !value.startsWith('//') && !/[\\\s]/.test(value) ? value : null
}
