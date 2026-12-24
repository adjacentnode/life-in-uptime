/** Drop a square photo in public/guests named after the episode, like 028.jpg, and it shows up. */
export function guestPhoto(number: string): string | null {
  return (process.env.GUEST_PHOTOS ?? "").split(" ").includes(`${number}.jpg`) ? `/guests/${number}.jpg` : null;
}
