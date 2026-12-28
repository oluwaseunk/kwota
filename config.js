// Kwota settings. Edit this one file to switch on the Kwota service.
// relay: the web address of your Cloudflare Worker, for example 'https://kwota-relay.yourname.workers.dev'
//        With it set: usage counts, the message board, offers choice, PIN-reset by email and backup keys work.
// verify: true once WhatsApp codes are set up on the relay. Leave false until then.
// googleClientId: the OAuth client ID from Google Cloud (ends in .apps.googleusercontent.com).
//        With it set: "Back up to Google Drive" works. It is not a secret; it is safe in this file.
window.KWOTA_CONFIG = { relay: 'window.KWOTA_CONFIG = { relay: 'https://kwota-relay.oluwaseun-306.workers.dev', verify: false, googleClientId: '' };', verify: false, googleClientId: '' };
