#!/bin/bash
set -e

cd "$(dirname "$0")"

usage() {
  echo "Usage: ./bootstrap.sh <macos|windows|linux>"
  echo "Run it without an argument to be asked which operating system you are on."
}

ask_operating_system() {
  if [ ! -t 0 ]; then
    echo "No operating system given."
    usage
    exit 1
  fi
  echo "Which operating system are you on?"
  echo "  1) macOS"
  echo "  2) Windows (run from Git Bash; or use bootstrap.ps1 in PowerShell)"
  echo "  3) Linux (including WSL)"
  read -r -p "Enter 1, 2 or 3: " OPERATING_SYSTEM_ANSWER
}

normalize_operating_system() {
  case "$(echo "$1" | tr '[:upper:]' '[:lower:]')" in
    1 | macos | mac | darwin) echo "macos" ;;
    2 | windows | win) echo "windows" ;;
    3 | linux | wsl) echo "linux" ;;
    *) echo "" ;;
  esac
}

# Stop if the answer does not match the shell this script runs in, because the wrong setup would fail halfway.
check_operating_system_matches() {
  local detected
  case "$(uname -s)" in
    Darwin) detected="macos" ;;
    Linux) detected="linux" ;;
    MINGW* | MSYS* | CYGWIN*) detected="windows" ;;
    *) detected="unknown" ;;
  esac
  if [ "$1" != "$detected" ]; then
    echo "You chose '$1', but this shell is running on '$detected' ($(uname -s))."
    echo "Run ./bootstrap.sh again with the right operating system."
    exit 1
  fi
}

install_project() {
  echo "Installing npm dependencies..."
  npm ci
  echo "Installing the Playwright browser (downloaded to Playwright's cache folder, outside this project)..."
  npx playwright install "$@" chromium
  echo "Setup complete. Node $(node --version). Run the tests with: npm test"
}

setup_macos() {
  if ! type brew > /dev/null 2>&1; then
    echo "Installing Homebrew..."
    /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
  fi

  # A fresh Homebrew is not on the PATH of this shell yet (Apple silicon installs to /opt/homebrew).
  for BREW in /opt/homebrew/bin/brew /usr/local/bin/brew; do
    if [ -x "$BREW" ]; then
      eval "$("$BREW" shellenv)"
      break
    fi
  done

  if ! brew list nvm > /dev/null 2>&1; then
    echo "Installing nvm..."
    brew install nvm
  fi
  export NVM_DIR="$HOME/.nvm"
  mkdir -p "$NVM_DIR"
  # --no-use: without a default Node yet, sourcing nvm.sh returns an error that would stop this script.
  source "$(brew --prefix nvm)/nvm.sh" --no-use

  echo "Installing Node from .nvmrc..."
  nvm install
  nvm use
  nvm alias default "$(nvm version current)"

  for RC in ~/.zshrc ~/.bashrc; do
    touch "$RC"
    grep -q NVM_DIR "$RC" || echo 'export NVM_DIR="$HOME/.nvm"' >> "$RC"
    grep -Eq '^source.*nvm.sh$' "$RC" || echo 'source $(brew --prefix nvm)/nvm.sh' >> "$RC"
  done

  install_project
}

setup_linux() {
  if ! type curl > /dev/null 2>&1; then
    echo "curl is required. Install it first, for example: sudo apt install curl"
    exit 1
  fi

  export NVM_DIR="$HOME/.nvm"
  if [ ! -s "$NVM_DIR/nvm.sh" ]; then
    echo "Installing nvm..."
    curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
  fi
  source "$NVM_DIR/nvm.sh" --no-use

  echo "Installing Node from .nvmrc..."
  nvm install
  nvm use
  nvm alias default "$(nvm version current)"

  # --with-deps installs the system libraries the browser needs; it uses apt and asks for sudo.
  install_project --with-deps
}

setup_windows() {
  if ! type powershell.exe > /dev/null 2>&1; then
    echo "powershell.exe was not found. Open PowerShell and run:"
    echo "  powershell -ExecutionPolicy Bypass -File .\\bootstrap.ps1"
    exit 1
  fi
  powershell.exe -NoProfile -ExecutionPolicy Bypass -File bootstrap.ps1
}

OPERATING_SYSTEM_ANSWER="${1:-}"
if [ -z "$OPERATING_SYSTEM_ANSWER" ]; then
  ask_operating_system
fi
CHOICE="$(normalize_operating_system "$OPERATING_SYSTEM_ANSWER")"
if [ -z "$CHOICE" ]; then
  echo "Unknown operating system."
  usage
  exit 1
fi
check_operating_system_matches "$CHOICE"

echo "Setting up for: $CHOICE"
"setup_$CHOICE"
