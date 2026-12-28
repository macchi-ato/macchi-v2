// A 32 × 26 pixel canvas. Each letter is one pixel and dots are transparent.
// The #tail and #eyes groups are animated in terminal.css.

function setupJinkay() {
  const pup = document.querySelector("#pup")
  const svg = document.querySelector("#dog")

  const colors = {
    k: "#27202a",
    t: "#e9a559",
    s: "#b86a36",
    p: "#e67b6b",
    w: "#fff0cd",
    v: "#a881ed",
    n: "#15131e"
  }

  const body = [
    ".............kk",
    "............kttk",
    "......kk...ktptk",
    ".....kttkkkttptk",
    ".....ktptttttttk",
    ".....kttttttttttk",
    "....ktttttttttttk",
    "....kttttwttttttk",
    "...kttttwwttttttk",
    "...ktttwwwttttttk",
    "..kkwwwwwwwtttttk",
    "..knnwwwwwwttttsk",
    "..kwwwwwwwwwwtsk",
    "...kkwwkkwwwssk",
    ".....kkwwwwvvvkk",
    "......kvvvvvvktk",
    "......kwwwvvktttk",
    "......kwwwsktttttk",
    "......kwwwsttttttsk",
    "......kwwwstttttttk",
    "......kwwktttkttttsk",
    "......kwwkttktttttsk",
    ".....kwwktttkttttssk",
    ".....kwkwwwkkwwsssk",
    ".....kkkkkkkkkkkkk"
  ]

  const tail = [
    "......kkk",
    ".....kwwwk",
    ".....kwwwk",
    "......ktttk",
    "......ktttk",
    ".....ktttsk",
    "...kktttssk",
    ".kkttttssk",
    "kttttsssk",
    "kssssskk",
    ".kkkkk"
  ]

  const eyes = ["n....nn", "n....nn"]

  function drawLayer(id, rows, x, y) {
    const group = document.createElementNS(svg.namespaceURI, "g")
    group.id = id

    // Group the squares by color so each layer needs only one path per color.
    const paths = {}

    rows.forEach((row, dy) =>
      [...row].forEach((color, dx) => {
        if (colors[color])
          paths[color] = (paths[color] || "") + `M${x + dx} ${y + dy}h1v1h-1Z`
      })
    )

    Object.entries(paths).forEach(([color, d]) => {
      const path = document.createElementNS(svg.namespaceURI, "path")
      path.setAttribute("fill", colors[color])
      path.setAttribute("d", d)
      group.append(path)
    })

    svg.append(group)
  }

  // Draw from back to front. The last two arguments position each layer.
  drawLayer("tail", tail, 17, 13)
  drawLayer("body", body, 1, 0)
  drawLayer("eyes", eyes, 6, 8)

  let petTimer

  pup.addEventListener("click", () => {
    pup.classList.add("petted")
    clearTimeout(petTimer)
    petTimer = setTimeout(() => pup.classList.remove("petted"), 950)
    document.querySelector("#status").textContent = "You gave Jinkay a pat."
  })
}

setupJinkay()
