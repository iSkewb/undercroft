# Undercroft desktop app

The whole game is `index.html` here, shown in an Electron window. The website now only points to the download.

    npm install
    npm run start            # play it here
    npx electron . --local   # test mode: two windows, no internet
    npm run pack             # Windows build in dist/ (behind a proxy: ELECTRON_GET_USE_PROXY=1)

`bundle.js` swaps the web fonts, Firebase and Three.js for files on disk, and stops if `index.html` changes in a way it doesn't expect. Zip `dist/Undercroft-win32-x64` to send it to friends.
