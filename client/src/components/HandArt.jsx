// The drawn rock-paper-scissors hands, used until real hand images are
// dropped into client/src/assets/rps/. 2D outlined hands from the Figma file
// (page "Purple Vibranium Theme", components Hand/Rock, Hand/Paper,
// Hand/Scissors): light purple outline (--color-accent-soft), near-black
// purple inside (--color-hand-fill).

const OUTLINE = 'fill-hand-fill stroke-accent-soft';
const LINE = 'stroke-accent-soft';
const round = { strokeLinecap: 'round', strokeLinejoin: 'round' };

const HANDS = {
  rock: (
    <>
      <path
        className={OUTLINE}
        strokeWidth="6"
        {...round}
        d="M55 137V118C42 111 34 100 34 85L35 44C35 34 39 28 47 28C54 28 59 32 60 38C60 28 64 23 72 23C79 23 83 28 83 36C84 28 88 25 95 26C103 26 107 32 107 40C110 34 115 33 120 36C125 39 127 45 127 53L126 85C126 101 118 112 106 119V137H55Z"
      />
      <path
        className={LINE}
        fill="none"
        strokeWidth="3.5"
        {...round}
        d="M60 38V66C60 72 64 75 71 75M83 36V65C83 71 87 74 94 74M107 40V64C107 70 111 73 117 73"
      />
      <path
        className={OUTLINE}
        strokeWidth="5"
        {...round}
        d="M37 78C41 71 48 69 55 71L96 80C104 82 108 87 106 94C104 101 98 104 90 102L62 96C60 105 54 109 48 109"
      />
    </>
  ),
  paper: (
    <>
      <path
        className={OUTLINE}
        strokeWidth="6"
        {...round}
        d="M64 146L63 130C62 121 55 115 49 108L26 81C22 76 23 70 27 67C31 64 36 65 40 69L56 86C58 88 60 87 60 84L51 33C50 27 53 22 58 21C64 20 68 24 69 30L76 67V23C76 17 80 13 85 13C90 13 94 17 94 23V66L99 30C100 24 104 21 109 22C114 23 117 27 116 33L111 72L119 46C121 41 125 39 129 40C134 42 136 46 134 52L125 87L124 106C123 117 115 123 113 132L112 146H64Z"
      />
      <path
        className={LINE}
        fill="none"
        strokeWidth="3"
        {...round}
        d="M60 85C69 90 74 99 73 110M77 79C88 75 101 76 111 81M83 117C91 120 99 119 105 115"
      />
    </>
  ),
  scissors: (
    <>
      <path
        className={OUTLINE}
        strokeWidth="7"
        {...round}
        d="M59 143L58 130C47 123 40 112 40 100V91C40 84 46 80 52 82L58 85L43 34C40 24 43 17 50 16C57 15 61 20 64 29L79 72L96 28C99 20 104 17 110 20C117 23 117 30 114 38L99 85C109 87 117 95 118 105C120 116 113 125 106 131V143H59Z"
      />
      <path
        className={OUTLINE}
        strokeWidth="4"
        {...round}
        d="M58 86C57 78 61 73 67 74C72 74 75 79 76 85L79 99C80 105 77 110 72 111C66 112 62 108 60 102L58 86Z"
      />
      <path
        className={OUTLINE}
        strokeWidth="4"
        {...round}
        d="M41 91C42 85 47 82 52 84C56 85 58 89 59 94L62 104C64 110 61 115 56 116C50 117 46 113 44 108"
      />
      <path
        className={OUTLINE}
        strokeWidth="4"
        {...round}
        d="M109 94C102 88 95 88 88 91L74 98C68 101 66 106 69 111C72 116 77 116 83 114L96 109C94 117 97 122 102 125"
      />
    </>
  ),
};

export default function HandArt({ choice, className = '' }) {
  return (
    <svg viewBox="0 0 160 160" className={`block h-full w-full ${className}`} aria-hidden="true">
      {HANDS[choice]}
    </svg>
  );
}
