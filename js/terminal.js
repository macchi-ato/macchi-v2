// Terminal elements

const find = selector => document.querySelector(selector)
const input = find("#input")
const form = find("#command")
const output = find("#output")
const currentFolder = find("#current-folder")
const welcome = find("#welcome")
const log = find("#log")
const statusLine = find("#status")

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

// Command execution

function focusPrompt() {
  if (matchMedia("(pointer: fine)").matches) input.focus({ preventScroll: true })
}

function run(raw) {
  const value = raw.trim()
  if (!value) return

  const command = findCommand(value)

  if (recent.at(-1) !== value) recent.push(value)
  if (recent.length > 100) recent.shift()

  cursor = recent.length
  draft = ""
  input.value = ""
  updateEntry()

  if (command?.name === "clear") {
    log.replaceChildren()
    welcome.hidden = false
    currentFolder.textContent = "home"
    output.scrollTop = 0
    statusLine.textContent = "Terminal cleared"
  } else {
    welcome.hidden = true

    const article = document.createElement("article")
    const prefix = document.createElement("span")
    prefix.className = "prompt"
    prefix.textContent = form.querySelector(".prompt").textContent
    article.append(prefix, " ", value)

    const result = document.createElement("div")
    result.className = "result"
    if (command) {
      currentFolder.textContent = command.name
      command.render(result)
    } else {
      showUnknown(result)
    }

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
  const match = commands.find(command => (prefix + command.name).startsWith(entered))

  return match && prefix + match.name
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
  const match = input.value ? firstMatch() : "--" + commands[0].name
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
    return
  }

  // Focus before the browser inserts the first character so typing stays native.
  if (event.defaultPrevented || event.isComposing) return
  if (event.ctrlKey || event.metaKey || event.altKey) return
  if (event.key.length !== 1 || event.key === " ") return
  if (event.target.isContentEditable || event.target.matches("input, textarea, select")) return
  if (!window.getSelection().isCollapsed) return

  focusPrompt()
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

// Welcome screen and initial prompt

const featured = commands.filter(command => command.featured)
welcome.querySelector(".flags").replaceWith(flagList(featured))

updateEntry()
focusPrompt()
