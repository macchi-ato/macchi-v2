// Terminal elements

const find = selector => document.querySelector(selector)
const input = find("#input")
const form = find("#command")
const output = find("#output")
const log = find("#log")
const flags = find(".flags")
const pup = find("#pup")
const statusLine = find("#status")

// Portfolio links and available commands

const resume = "assets/vidalgmartin_resume.pdf"
const email = "vidalgmartin@hotmail.com"
const github = "https://github.com/macchi-ato"

const commands = [
  "about",
  "projects",
  "resume",
  "contact",
  "help",
  "clear",
  "jinkay"
]

const aliases = {
  a: "about",
  p: "projects",
  r: "resume",
  c: "contact",
  h: "help",
  "?": "help",
  whoami: "about",
  ls: "projects",
  reset: "clear"
}

// History and the unfinished input restored by Down Arrow

const recent = []
let cursor = 0
let draft = ""

// Themes and window controls

const themeButton = find("#theme")
const root = document.documentElement
const themeKey = "terminal-appearance"

function applyTheme(theme) {
  root.dataset.theme = theme
  const next = theme === "sunset" ? "Sunrise (light)" : "Sunset (dark)"
  themeButton.title = "Switch to " + next
  themeButton.setAttribute("aria-label", themeButton.title)
  find('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue("--desktop").trim()
}

function savedTheme() {
  try {
    const stored = localStorage.getItem(themeKey)
    // Paper was the original light theme. Dusk and new visits use Sunset.
    if (stored === "sunrise" || stored === "paper") return "sunrise"
  } catch {
    // The default theme works without storage.
  }

  return "sunset"
}

applyTheme(savedTheme())

themeButton.addEventListener("click", () => {
  const theme = root.dataset.theme === "sunset" ? "sunrise" : "sunset"
  applyTheme(theme)
  statusLine.textContent = "Theme changed to " + (theme === "sunset" ? "Sunset" : "Sunrise")

  try {
    localStorage.setItem(themeKey, theme)
  } catch {
    // The theme still works for this visit.
  }
})

find("#expand").addEventListener("click", event => {
  const expanded = find("main").classList.toggle("expanded")
  const button = event.currentTarget

  button.setAttribute("aria-pressed", String(expanded))
  button.title = expanded ? "Restore window" : "Maximize window"
  button.setAttribute("aria-label", button.title)
})

// Jinkay

// Pixel sprite drawn on a 32 × 26 grid. The eyes and tail move independently.
function drawDog() {
  const sprite = [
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

  const colors = {
    k: "#27202a",
    t: "#e9a559",
    s: "#b86a36",
    p: "#e67b6b",
    w: "#fff0cd",
    v: "#a881ed",
    n: "#15131e"
  }

  const svg = find("#dog")

  function layer(id, rows, x, y) {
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

  layer("tail", [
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
  ], 17, 13)

  layer("body", sprite, 1, 0)
  layer("eyes", ["n....nn", "n....nn"], 6, 8)
}

drawDog()

let petTimer

pup.addEventListener("click", () => {
  pup.classList.add("petted")
  clearTimeout(petTimer)
  petTimer = setTimeout(() => pup.classList.remove("petted"), 950)
  statusLine.textContent = "You gave Jinkay a pat."
})

// Shared output elements

function element(tag, text, className) {
  const node = document.createElement(tag)

  if (text) node.textContent = text
  if (className) node.className = className

  return node
}

function link(text, href, download = false) {
  const anchor = element("a", text)
  anchor.href = href

  if (download) anchor.download = "Martin-Vidal-Garibay-Resume.pdf"
  else if (!href.startsWith("mailto:")) {
    anchor.target = "_blank"
    anchor.rel = "noopener noreferrer"
    anchor.append(" ↗")
  }

  return anchor
}

// Selected projects

function projectList() {
  const projects = [
    ["torus", "Upload and explore 3D models in the browser."],
    ["ato", "A gallery for my Blender models."],
    ["aptt", "Plan courses and assessments on mobile."],
  ]

  const list = element("ul")

  projects.forEach(([name, summary]) => {
    const row = element("li")
    row.append(link(name, github + "/" + name), summary)
    list.append(row)
  })

  return list
}

// Help menu

function flag(name, description) {
  const button = element("button")
  button.dataset.flag = name
  button.append(element("strong", "--" + name), element("span", description))

  return button
}

function help() {
  const list = flags.cloneNode(true)

  list.append(
    flag("clear", "Clear screen"),
    flag("jinkay", "Meet my dog")
  )

  return list
}

// Output for each command

function renderResult(command, result) {
  const line = (...nodes) => {
    const p = element("p")
    p.append(...nodes)
    result.append(p)
  }

  switch (command) {
    case "about":
      line(
        "Hi, I’m Martin. I build full-stack applications and study computing systems at Georgia Tech."
      )
      line(
        "Lately I’ve been writing C and exploring how operating systems work. I also draw in ink, make ",
        link("3D art", "https://ato-1a2.pages.dev/"),
        ", and walk my dog Jinkay."
      )
      break

    case "projects":
      result.append(projectList())
      line(link("All my projects", github))
      break

    case "resume":
      line(
        link("View resume (PDF)", resume),
        "   ",
        link("Download PDF ↓", resume, true)
      )
      break

    case "contact": {
      const copy = element("button", "Copy email")

      copy.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(email)
          copy.textContent = "Copied!"
          statusLine.textContent = "Email copied"
        } catch {
          copy.textContent = "Select the address to copy it"
        }
      })

      line(link(email, "mailto:" + email), "   ", copy)
      line(
        link("LinkedIn", "https://www.linkedin.com/in/martin-vidal-garibay-2b912929a/")
      )
      break
    }

    case "jinkay":
      line(
        "Jinkay is my dog and the little pixel pup at the top of this window. Click the pup to give Jinkay a pat."
      )
      break

    case "help":
      line("Click a flag, type it, or just enter its name.")
      result.append(help())
      break

    default: {
      const button = element("button", "--help")
      button.dataset.flag = "help"
      line(
        element("span", "Unknown flag. ", "error"),
        "Try ",
        button,
        " to see what’s available."
      )
    }
  }
}

// Command execution

function focusPrompt() {
  if (matchMedia("(pointer: fine)").matches) input.focus({ preventScroll: true })
}

function run(raw) {
  const value = raw.trim()
  if (!value) return

  // Accept a bare command, a flag, or a command prefixed with "macchi".
  const [key] = value
    .toLowerCase()
    .replace(/^macchi\s+/, "")
    .replace(/^[-–—]+/, "")
    .split(/[\s=]+/)

  const command = Object.hasOwn(aliases, key) ? aliases[key] : key

  if (recent.at(-1) !== value) recent.push(value)
  if (recent.length > 100) recent.shift()

  cursor = recent.length
  draft = ""
  input.value = ""
  updateEntry()

  if (command === "clear") {
    log.replaceChildren()
    output.scrollTop = 0
    statusLine.textContent = "Terminal cleared"
  } else {
    const article = element("article")
    const prefix = element("span", find("#command .prompt").textContent, "prompt")
    article.append(prefix, " ", value)

    const result = element("div", "", "result")
    renderResult(command, result)
    article.append(result)
    log.append(article)

    if (log.childElementCount > 40) log.firstElementChild.remove()

    // Keep the command visible when its output is taller than the window.
    const top =
      article.getBoundingClientRect().top -
      output.getBoundingClientRect().top +
      output.scrollTop

    output.scrollTop = top - 18
  }

  focusPrompt()
}

// Input suggestions and tab completion

function firstMatch() {
  const entered = input.value.toLowerCase()
  const prefix = entered.startsWith("-") ? "--" : ""
  const match = commands.find(command => (prefix + command).startsWith(entered))

  return match && prefix + match
}

function updateEntry() {
  const value = input.value
  const suggestion = value && firstMatch()

  find(".entry").classList.toggle("empty", !value)
  find(".send").disabled = !value.trim()

  // Match the typed text width so only the suggested suffix is visible.
  find("#measure").textContent = value
  find("#completion").textContent = suggestion ? suggestion.slice(value.length) : ""
}

function complete() {
  const match = input.value ? firstMatch() : "--about"
  if (!match) return

  input.value = match
  updateEntry()
  input.focus()
}

// Command history

function historyStep(delta) {
  if (cursor === recent.length) draft = input.value

  cursor = Math.max(0, Math.min(recent.length, cursor + delta))
  input.value = recent[cursor] ?? draft

  if (!recent.length) statusLine.textContent = "No previous commands"

  updateEntry()
  input.focus()
  input.setSelectionRange(input.value.length, input.value.length)
}

// Form and keyboard events

form.addEventListener("submit", event => {
  event.preventDefault()
  run(input.value)
})

input.addEventListener("input", () => {
  cursor = recent.length
  updateEntry()
})

input.addEventListener("keydown", event => {
  if (event.isComposing || event.metaKey || event.altKey || event.ctrlKey) return

  const key = event.key

  if (key === "ArrowUp" || key === "ArrowDown") {
    event.preventDefault()
    historyStep(key === "ArrowUp" ? -1 : 1)
  } else if (
    key === "Tab" &&
    !event.shiftKey &&
    input.value &&
    find("#completion").textContent
  ) {
    event.preventDefault()
    complete()
  } else if (key === "Escape") {
    if (!input.value && find("main").classList.contains("expanded")) find("#expand").click()
    input.value = ""
    updateEntry()
  }
})

document.addEventListener("keydown", event => {
  if (event.ctrlKey && event.key.toLowerCase() === "l") {
    event.preventDefault()
    run("clear")
  }
})

// Flag buttons and shortcut controls

document.addEventListener("click", event => {
  const button = event.target.closest("button")

  if (button?.dataset.flag) run("--" + button.dataset.flag)
  else if (button?.dataset.action === "complete") complete()
  else if (button?.dataset.action === "history") historyStep(-1)
  else if (button?.dataset.action === "clear") run("clear")
  else if (
    !button &&
    !event.target.closest("a") &&
    window.getSelection().isCollapsed &&
    event.target.closest(".screen")
  ) {
    input.focus({ preventScroll: true })
  }
})

// Initial prompt

updateEntry()
focusPrompt()
