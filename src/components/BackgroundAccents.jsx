export default function BackgroundAccents({ variant = 'default' }) {
  const isWelcome = variant === 'welcome';
  return (
    <div className="welcome-bg-accents" aria-hidden="true">
      <svg
        className="bg-wave-top"
        viewBox="0 0 1440 520"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M0,0 L460,0 C390,170 220,250 0,310 Z"
          fill="#dbeafe"
          fillOpacity={isWelcome ? '0.58' : '0.52'}
        />
        <path
          d="M0,0 L680,0 C540,120 310,210 0,240 Z"
          fill="#eff6ff"
          fillOpacity={isWelcome ? '0.7' : '0.65'}
        />
        <path
          d="M1080,0 L1440,0 L1440,360 C1310,270 1190,150 1080,0 Z"
          fill="#dbeafe"
          fillOpacity={isWelcome ? '0.52' : '0.48'}
        />
      </svg>
      <div className="bg-curve-right" />
      <svg
        className="bg-wave-bottom"
        viewBox="0 0 1440 260"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M0,150 C240,220 460,230 760,185 C1060,140 1260,70 1440,30 L1440,260 L0,260 Z"
          fill="#dbeafe"
          fillOpacity={isWelcome ? '0.55' : '0.5'}
        />
        <path
          d="M0,195 C320,245 640,215 980,155 C1190,118 1340,95 1440,85 L1440,260 L0,260 Z"
          fill="#bfdbfe"
          fillOpacity={isWelcome ? '0.38' : '0.34'}
        />
      </svg>
    </div>
  );
}
