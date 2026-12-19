/**
 * ─────────────────────────────────────────────────────────────────────────
 *  CENTRAL WEDDING CONFIGURATION
 *  Everything that changes from wedding to wedding lives in this one file.
 * ─────────────────────────────────────────────────────────────────────────
 */

export interface WeddingConfig {
  groom: string;
  bride: string;

  /** Wedding date as YYYY-MM-DD (e.g. "2027-02-14"). Leave '' until confirmed. */
  weddingDate: string;
  /** 24-hour HH:MM, in the wedding timezone. The countdown targets startTime. */
  startTime: string;
  endTime: string;
  /** Event timezone. The countdown is always computed against this zone. */
  timezone: 'Asia/Kolkata';

  venueName: string;
  venueHall: string;
  /** Optional full address. Shown only when not empty. */
  venueAddress: string;
  /**
   * Google Maps link for "EXPLORE VENUE".
   * Leave '' until the exact location is confirmed – the button will then
   * politely tell guests the map link is coming soon.
   * Example: "https://maps.app.goo.gl/xxxxxxxx"
   */
  mapsUrl: string;

  /**
   * Couple photograph. Put the file in `public/images/` and set e.g.
   * 'images/couple.jpg'. Leave '' to show the decorative placeholder.
   */
  couplePhoto: string;
  /** CSS object-position – moves the crop. e.g. "50% 20%" shows more of the top. */
  couplePhotoPosition: string;
  /** CSS aspect-ratio of the portrait frame. */
  couplePhotoAspect: string;

  /** Optional instrumental ambience (starts only after the guest taps the music button). */
  audioSrc: string;

  /**
   * Published website URL that guests share. Leave '' to share the page's
   * current address, which is what you want once the site is live.
   */
  shareUrl: string;
  shareTitle: string;
  shareText: string;
}

export const weddingConfig: WeddingConfig = {
  groom: 'Karthikeyan',
  bride: 'Jyothika',

  weddingDate: '2027-02-10', // YYYY-MM-DD (10 February 2027)
  startTime: '09:30',
  endTime: '10:30',
  timezone: 'Asia/Kolkata',

  venueName: 'Nakshatra Mahal',
  venueHall: 'Meivazhisalai',
  venueAddress: 'Keelakurichi Post, Pudukkottai District',
  mapsUrl: 'https://maps.app.goo.gl/ptAzWLrsaaLHar657?g_st=aw',

  couplePhoto: 'images/couple.jpg', // file lives in public/images/
  couplePhotoPosition: '50% 4%',
  couplePhotoAspect: '3 / 4',

  audioSrc: 'audio/ambience.mp3', // ← put your instrumental track at public/audio/ambience.mp3

  shareUrl: '',
  shareTitle: 'Karthikeyan weds Jyothika — Wedding Invitation',
  shareText: 'With the blessings of our families, you are cordially invited to the wedding of Karthikeyan & Jyothika.',
};
