export function SanauraLogo({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="logo-gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#10b981" />
        </linearGradient>
      </defs>
      <path
        d="M50 10C83.1371 10 90 16.8629 90 50V70C90 86.5685 76.5685 100 60 100H40C23.4315 100 10 86.5685 10 70V50C10 16.8629 16.8629 10 50 10Z"
        fill="url(#logo-gradient)"
        transform="scale(0.9) translate(5, 5)"
      />
      <path
        d="M25 55V75C25 81.6274 30.3726 87 37 87H63C69.6274 87 75 81.6274 75 75V55L50 80L25 55Z"
        fill="white"
        opacity="0.2"
      />
      <path
        d="M50 20C40 20 35 30 35 35C35 40 40 45 50 45C60 45 65 40 65 35C65 30 60 20 50 20Z"
        fill="white"
        opacity="0.2"
      />
       <path 
         d="M50 25 C 40 25, 40 40, 50 40 C 60 40, 60 25, 50 25 M 50 25 C 45 25, 45 35, 50 35 C 55 35, 55 25, 50 25"
         stroke="white"
         strokeWidth="3"
         strokeLinecap="round"
         strokeLinejoin="round"
       />
       <path
        d="M50 70 L50 50 M40 60 L50 70 L60 60"
        stroke="white"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
