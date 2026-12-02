const palettes = {
  Vegetables: { leaf: '#5d8654', lightLeaf: '#83a76b', produce: '#d97852', pot: '#c98568' },
  Herbs: { leaf: '#52805a', lightLeaf: '#85a879', produce: '#a6b57a', pot: '#ad876d' },
  Berries: { leaf: '#648657', lightLeaf: '#93ad70', produce: '#bd5f58', pot: '#c98568' },
  Flowers: { leaf: '#648657', lightLeaf: '#93ad70', produce: '#d89b52', pot: '#b98876' },
};

function getVariant(id = '') {
  return Array.from(id).reduce((total, character) => total + character.charCodeAt(0), 0) % 3;
}

function Produce({ type, variant, color }) {
  if (type === 'Flowers') {
    return (
      <g transform={`translate(${variant ? 112 : 91} ${variant === 2 ? 48 : 54})`}>
        {[0, 60, 120, 180, 240, 300].map((rotation) => (
          <ellipse
            key={rotation}
            cx="0"
            cy="-10"
            rx="6"
            ry="11"
            fill={variant === 1 ? '#d99da1' : '#e4c370'}
            transform={`rotate(${rotation})`}
          />
        ))}
        <circle r="6" fill={color} />
      </g>
    );
  }

  if (type === 'Berries') {
    return (
      <g>
        <path
          d="M85 95c-16-14-22 4-9 13 9 8 13 18 17 0 5 18 10 8 19 0 13-10 7-27-9-13"
          fill={color}
        />
        <path d="M91 91l4 7 5-7 5 6 5-8" fill="none" stroke="#69894f" strokeWidth="3" />
        <circle cx="89" cy="102" r="1.5" fill="#f5dfc8" />
        <circle cx="100" cy="105" r="1.5" fill="#f5dfc8" />
        <circle cx="108" cy="100" r="1.5" fill="#f5dfc8" />
      </g>
    );
  }

  if (type === 'Vegetables') {
    return variant === 1 ? (
      <path d="M91 84c-4-16 1-25 8-26 8 1 12 10 8 26l-3 18c-1 8-10 8-11 0z" fill={color} />
    ) : (
      <g>
        <path d="M83 92c-4-17 3-25 12-22 6 2 8 9 6 19l-2 13c-1 8-12 8-14 0z" fill={color} />
        <path d="M103 88c-3-14 3-23 11-21 7 2 9 10 6 20l-3 14c-2 8-12 7-13-1z" fill="#e59a5e" />
        <path
          d="M94 72l-4-7m7 7 1-8m17 4-2-7m6 8 5-5"
          stroke="#6b8b4f"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
    );
  }

  return (
    <g fill={color}>
      <circle cx="89" cy="91" r="10" />
      <circle cx="108" cy="85" r="11" />
      <path d="M87 82l-5-6 8 2 4-6 2 8m12-6-4-7 8 4 6-3-2 8" fill="#6b8b4f" />
      <path d="M89 83v-7m18 2v-8" stroke="#56804e" strokeWidth="2.5" />
    </g>
  );
}

export default function PlantIllustration({ plant, className = '' }) {
  const palette = palettes[plant.type] || palettes.Vegetables;
  const variant = getVariant(plant.id);

  return (
    <svg
      className={`botanical-illustration ${className}`.trim()}
      viewBox="0 0 200 180"
      role="img"
      aria-label={`${plant.name} illustration`}
    >
      <ellipse cx="100" cy="158" rx="48" ry="7" fill="#566e4c" opacity=".12" />
      <path d="M54 128h92l-9 34H63z" fill={palette.pot} />
      <rect x="50" y="122" width="100" height="13" rx="5" fill="#d49a79" />
      <path d="M100 124V61" fill="none" stroke="#638456" strokeWidth="4" strokeLinecap="round" />
      <path
        d="M99 99c-21-22-42-17-43-1 14 12 29 14 43 10m2-25c17-23 36-22 41-8-10 15-24 21-41 19m-1-1c-18-16-34-12-36 1 10 10 23 12 36 8m2-18c12-16 27-15 30-5-8 10-18 14-30 12"
        fill={palette.leaf}
      />
      <path
        d="M57 99c16 0 29 4 41 10m45-28c-15 6-26 13-39 22m-31 1c13 0 23 3 34 8m30-19c-10 4-18 8-28 13"
        fill="none"
        stroke={palette.lightLeaf}
        strokeWidth="1.5"
        opacity=".8"
      />
      <Produce type={plant.type} variant={variant} color={palette.produce} />
      <path d="M75 125c8-4 17-5 25-2 8-3 17-2 25 2" fill="none" stroke="#72543f" strokeWidth="3" />
    </svg>
  );
}
