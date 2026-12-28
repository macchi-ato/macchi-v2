// Order controls the menus and Tab completion. A description adds a command
// to --help. Featured commands also appear on the welcome screen.

const commands = [
  {
    name: "about",
    aliases: ["a", "whoami"],
    description: "About me",
    featured: true,
    render: showAbout
  },
  {
    name: "projects",
    aliases: ["p", "ls"],
    description: "Selected projects",
    featured: true,
    render: showProjects
  },
  {
    name: "resume",
    aliases: ["r"],
    description: "View my resume",
    featured: true,
    render: showResume
  },
  {
    name: "contact",
    aliases: ["c"],
    description: "Get in touch",
    featured: true,
    render: showContact
  },
  {
    name: "help",
    aliases: ["h", "?"],
    render: showHelp
  },
  {
    name: "clear",
    aliases: ["reset"],
    description: "Clear screen"
  },
  {
    name: "jinkay",
    description: "Meet my dog",
    render: showJinkay
  }
]

function findCommand(value) {
  // Accept a bare command, a flag, or a command prefixed with "macchi".
  const [key] = value
    .toLowerCase()
    .replace(/^macchi\s+/, "")
    .replace(/^[-–—]+/, "")
    .split(/[\s=]+/)

  return commands.find(command => command.name === key || command.aliases?.includes(key))
}

// Shared output elements

function paragraph(...parts) {
  const p = document.createElement("p")
  p.append(...parts)
  return p
}

function link(text, href, downloadName) {
  const anchor = document.createElement("a")
  anchor.textContent = text
  anchor.href = href

  if (downloadName) {
    anchor.download = downloadName
  } else if (!href.startsWith("mailto:")) {
    anchor.target = "_blank"
    anchor.rel = "noopener noreferrer"
    anchor.append(" ↗")
  }

  return anchor
}

function flagList(items) {
  const list = document.createElement("div")
  list.className = "flags"

  for (const { name, description } of items) {
    const button = document.createElement("button")
    button.dataset.flag = name

    const flag = document.createElement("strong")
    flag.textContent = "--" + name
    const label = document.createElement("span")
    label.textContent = description

    button.append(flag, label)
    list.append(button)
  }

  return list
}

// Command output

function showAbout(result) {
  for (const row of portfolio.about) {
    const parts = row.map(part =>
      typeof part === "string" ? part : link(part.text, part.href)
    )
    result.append(paragraph(...parts))
  }
}

function showProjects(result) {
  const list = document.createElement("ul")

  for (const { name, description } of portfolio.projects) {
    const row = document.createElement("li")
    row.append(link(name, portfolio.github + "/" + name), description)
    list.append(row)
  }

  result.append(list, paragraph(link("All my projects", portfolio.github)))
}

function showResume(result) {
  const { resume, resumeDownloadName } = portfolio
  result.append(paragraph(
    link("View resume (PDF)", resume),
    "   ",
    link("Download PDF ↓", resume, resumeDownloadName)
  ))
}

function showContact(result) {
  const { email, linkedin } = portfolio
  const copy = document.createElement("button")
  copy.textContent = "Copy email"

  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(email)
      copy.textContent = "Copied!"
      document.querySelector("#status").textContent = "Email copied"
    } catch {
      copy.textContent = "Select the address to copy it"
    }
  })

  result.append(
    paragraph(link(email, "mailto:" + email), "   ", copy),
    paragraph(link("LinkedIn", linkedin))
  )
}

function showJinkay(result) {
  result.append(paragraph(portfolio.jinkay))
}

function showHelp(result) {
  result.append(
    paragraph("Click a flag, type it, or just enter its name."),
    flagList(commands.filter(command => command.description))
  )
}

function showUnknown(result) {
  const error = document.createElement("span")
  error.className = "error"
  error.textContent = "Unknown flag. "

  const button = document.createElement("button")
  button.dataset.flag = "help"
  button.textContent = "--help"

  result.append(paragraph(error, "Try ", button, " to see what’s available."))
}
