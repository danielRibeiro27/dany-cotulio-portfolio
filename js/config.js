/* The only file you need to edit to connect the site to Dany. */
window.SITE = {
  email: "dany@example.com",   // where the booking form is sent
  phone: "(00) 00000-0000",   // shown on the page and used by the Call links
  area: "[sua cidade]",        // e.g. "Campinas e região"

  // How the form sends its email:
  //   "formsubmit" = sent in the background through formsubmit.co (free, no account, no backend).
  //                  The first message triggers a confirmation email. Click the link in it once.
  //   "mailto"     = opens the visitor's own email app with the message already written.
  sendWith: "formsubmit"
};
