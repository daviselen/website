// If the app never mounts (entry script blocked, failed or threw), #root stays
// empty and the visitor sees a blank page. External, not inline: the CSP's
// script-src 'self' blocks inline scripts.
var script = document.currentScript;

// The app never mounted, so the PostHog bundle never ran either. Post straight
// to its capture endpoint instead. Vite fills the data attributes from
// VITE_POSTHOG_KEY / VITE_POSTHOG_HOST; an unset variable is left as a literal
// "%VITE_...%", which is treated as "not configured". text/plain keeps the
// request "simple" so there's no CORS preflight; no person profile is created.
function reportBootFailure() {
  var key = script && script.dataset.posthogKey;
  var host = script && script.dataset.posthogHost;
  if (!key || !host || key.charAt(0) === "%" || host.charAt(0) === "%") return;
  try {
    navigator.sendBeacon(
      host.replace(/\/$/, "") + "/i/v0/e/",
      new Blob(
        [
          JSON.stringify({
            api_key: key,
            event: "boot_failed",
            distinct_id: "boot-failure-" + Math.random().toString(36).slice(2),
            properties: {
              $process_person_profile: false,
              $current_url: location.href,
              $lib: "boot-watchdog",
            },
          }),
        ],
        { type: "text/plain" }
      )
    );
  } catch (e) {
    // Analytics must never break the fallback message.
  }
}

setTimeout(function () {
  var root = document.getElementById("root");
  if (!root || root.childElementCount) return;
  var msg = document.createElement("p");
  msg.style.cssText = "font:20px sans-serif;padding:2rem;color:inherit";
  msg.textContent = "Something went wrong loading the site. ";
  var link = document.createElement("a");
  link.href = "/";
  link.textContent = "Reload";
  link.style.color = "inherit";
  msg.appendChild(link);
  root.appendChild(msg);
  reportBootFailure();
}, 8000);
