import { Fox } from './Fox'

export function SidebarLandscape() {
  return (
    <div className="side-landscape">
      <svg aria-hidden="true" viewBox="0 0 120 60" shapeRendering="crispEdges">
        <defs>
          <path
            id="pine"
            d="M5 0h2v3h1v3h2v2H8v2h2v2h2v2H7v3H5v-3H0v-2h2v-2h2V8H2V6h2V3h1Z"
          />
          <path id="glint" d="M0-2h1v2h2v1H1v2H0V1h-2V0h2Z" />
        </defs>
        <g className="day-sky">
          <path
            fill="#ffda6b"
            d="M83 12h7v1h2v2h1v7h-1v2h-2v1h-7v-1h-2v-2h-1v-7h1v-2h2Z"
          />
          <path
            fill="white"
            d="M9 16h4v-2h3v-3h8v2h3v3h6v2H9ZM55 23h4v-2h4v-2h5v3h5v2H55ZM98 9h4V7h6v2h4v2H98Z"
          />
        </g>
        <g className="night-sky" fill="#f2dd9d">
          <path d="M84 10h4v1h-2v2h-1v5h1v2h2v1h5v-1h1v2h-2v2h-3v1h-5v-1h-2v-2h-2v-2h-1v-5h1v-2h2v-2h2Z" />
          <use href="#glint" x="23" y="16" />
          <use href="#glint" x="69" y="9" />
          <use href="#glint" x="103" y="21" />
          <path d="M5 21h1v1H5ZM40 8h1v1h-1ZM54 19h1v1h-1ZM114 10h1v1h-1ZM92 5h1v1h-1ZM49 28h1v1h-1Z" />
        </g>
        <path
          fill="var(--ridge)"
          d="M0 30h8v2h8v3h9v3h14v-2h7v-3h8v-2h6v-3h7v2h5v3h5v2h13v-3h6v-2h6v-3h8v-2h10v35H0Z"
        />
        <path
          fill="var(--hill)"
          d="M0 33h13v2h10v3h12v2h8v2h17v-1h10v-2h8v-2h11v-2h13v-2h18v27H0Z"
        />
        <g fill="var(--pines)">
          <use href="#pine" x="5" y="24" />
          <use href="#pine" transform="translate(16 31) scale(.7)" />
          <use href="#pine" transform="translate(79 31) scale(.8)" />
          <use href="#pine" x="88" y="26" />
          <use href="#pine" transform="translate(101 18) scale(1.5)" />
          <path d="M0 39h11v1h13v3h14v2h17v2h9v-1h9v-2h10v-3h9v-2h12v-2h16v23H0Z" />
        </g>
        <path
          fill="var(--meadow)"
          d="M0 43h15v1h10v2h23v2h13v2h13v-2h16v-2h11v-3h19v17H0Z"
        />
        <path
          fill="var(--pines)"
          d="M0 53h13v1h11v2h23v2h12v2H0ZM81 60v-2h9v-2h10v-3h9v-2h11v9Z"
        />
        <path
          fill="#ffe69a"
          d="M6 49h2v1H6ZM17 51h1v2h-1ZM54 53h2v1h-2ZM62 56h1v1h-1ZM84 52h2v1h-2ZM105 47h2v1h-2Z"
        />
      </svg>
      <Fox place="sidebar" />
    </div>
  )
}
