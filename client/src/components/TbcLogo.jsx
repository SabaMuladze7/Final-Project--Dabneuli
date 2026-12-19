// TBC logo (course requirement): links to TBC Education. The white version is used in dark mode.
export function TbcLogo() {
  return (
    <a href="https://tbcbank.ge/ka/tbc-education" target="_blank" rel="noopener noreferrer"
      aria-label="თიბისი განათლება" title="თიბისი განათლება" style={{ display: 'inline-flex' }}>
      <picture>
        <source srcSet="/tbc-logo-white.svg" media="(prefers-color-scheme: dark)" />
        <img src="/tbc-logo.svg" alt="თიბისი" height="64" width="58" style={{ display: 'block' }} />
      </picture>
    </a>
  );
}
