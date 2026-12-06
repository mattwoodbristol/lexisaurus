// Where the app may reload itself into a new version (see src/web/fresh.ts).

/** Screens with nothing under way (home and the lists), where a reload loses nothing. */
export function safeToReload(hash: string): boolean {
  return ['', '#', '#/', '#/lessons', '#/themes', '#/listen', '#/settings'].includes(hash);
}
