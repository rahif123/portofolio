export function DownloadIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5" />
    </svg>
  );
}
export function SocialIcon({ name }: { name: string }) {
  if (name === "GitHub")
    return (
      <svg
        aria-hidden="true"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.55.1.76-.24.76-.54v-2.1c-3.09.67-3.75-1.32-3.75-1.32-.51-1.28-1.24-1.62-1.24-1.62-1.01-.69.08-.68.08-.68 1.12.08 1.7 1.14 1.7 1.14 1 1.69 2.6 1.2 3.24.92.1-.72.39-1.2.7-1.48-2.47-.28-5.06-1.23-5.06-5.49 0-1.22.44-2.22 1.14-3-.11-.29-.49-1.42.11-2.95 0 0 .93-.3 3.05 1.14a10.7 10.7 0 0 1 5.55 0c2.11-1.44 3.05-1.14 3.05-1.14.6 1.53.22 2.66.1 2.95.71.78 1.14 1.78 1.14 3 0 4.27-2.6 5.2-5.08 5.48.4.35.75 1.02.75 2.06v3.09c0 .3.2.65.76.54A11.1 11.1 0 0 0 12 .9Z" />
      </svg>
    );
  if (name === "Kaggle")
    return (
      <b className="k-icon" aria-hidden="true">
        k
      </b>
    );
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
    >
      <rect x="2.5" y="5" width="19" height="14" rx="1" />
      <path d="m3 6 9 7 9-7" />
    </svg>
  );
}
