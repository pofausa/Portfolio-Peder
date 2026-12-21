(() => {
  const player = document.getElementById('player')
  const film = player.querySelector('video')
  if (!player.showModal || !film.canPlayType('video/mp4')) return
  const quality = player.querySelector('select')
  const scenes = Array.from(player.querySelectorAll('[data-at]'))
  const notice = player.querySelector('.notice')
  const cheap = navigator.connection && (navigator.connection.saveData || /2g|3g/.test(navigator.connection.effectiveType))
  quality.value = cheap || innerWidth < 840 ? '720' : '1080'
  let target = 0
  let revision = 0
  let last = -1
  let trigger
  let pending
  const caption = document.getElementById('caption')
  const cues = [
    [0, 'Stressless Classic by Ekornes', 'An unofficial reconstruction to show where the veneer comes from.'],
    [4.5, 'Stressless Lamp', 'I kept the curve of the offcuts from the chair supports.'],
    [8, 'Stressless Lamp', '21 offcuts, held by a 3D-printed top plate and ring.'],
    [14.5, 'On show in Finland', 'My lamp on the Stressless stand at a trade fair with Ekornes.'],
    [20, 'Fausa Performance Wheels', 'I drew five spokes and built a 20-inch wheel in Fusion 360.'],
    [30, 'Porsche GT Concept', 'My independent student concept for a front-engine GT.'],
    [48, 'Taking shape', 'I took the profile sketch into Rhino to shape the body.'],
    [53, 'Paint booth', 'I printed the body in 3D, sanded it, then applied primer, paint and clear coat.'],
    [57, 'Digital Twin', 'A goalkeeper glove manufacturer commissioned this 3D model of a physical sample. I rigged the fingers to flex.']
  ]
  let cueIndex = -1
  function mark(t) {
    const cue = cues.reduce((n,item,i) => item[0] <= t ? i : n,0)
    if (cueIndex !== cue) {
      cueIndex = cue
      caption.firstElementChild.textContent = cues[cue][1]
      caption.lastElementChild.textContent = cues[cue][2]
    }
    const current = scenes.reduce((n, button, i) => +button.dataset.at <= t ? i : n, 0)
    if (current === last) return
    last = current
    scenes.forEach((button,i) => {
      if (i === current) button.setAttribute('aria-current', 'true')
      else button.removeAttribute('aria-current')
    })
  }
  function start() {
    const id = revision
    film.play().catch(error => {
      if (id !== revision || error.name === 'AbortError' || film.error) return
      notice.textContent = 'Press play in the video controls to start.'
    })
  }
  function load(t, play) {
    const id = ++revision
    target = t
    mark(t)
    clearTimeout(pending)
    notice.textContent = ''
    pending = setTimeout(() => {
      if (player.open && film.readyState < 2) notice.textContent = 'Loading film…'
    }, 800)
    film.onloadedmetadata = () => {
      if (id === revision && Math.abs(film.currentTime - target) > 0.08) film.currentTime = target
    }
    film.onerror = () => {
      if (!player.open || id !== revision) return
      const position = film.currentTime || target
      if (quality.selectedIndex > 0) {
        quality.selectedIndex--
        load(position, play)
      } else {
        clearTimeout(pending)
        notice.textContent = 'This browser could not load the film. Close to see the project photographs.'
      }
    }
    film.src = 'media/film-' + quality.value + '.mp4' + (t ? '#t=' + t.toFixed(3) : '')
    if (play) start()
  }
  document.querySelectorAll('[data-start]').forEach(link => {
    link.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      e.preventDefault()
      trigger = link
      player.showModal()
      document.documentElement.classList.add('lock')
      load(Number(link.dataset.start), true)
    })
  })
  quality.addEventListener('change', () => load(film.currentTime || target, !film.paused))
  scenes.forEach(button => button.addEventListener('click', () => {
    target = Number(button.dataset.at)
    if (film.error) load(target,true)
    else {
      if (film.readyState) film.currentTime = target
      mark(target)
      start()
    }
  }))
  film.addEventListener('timeupdate', () => { if (film.readyState && !film.seeking) mark(film.currentTime) })
  film.addEventListener('canplay', () => {
    clearTimeout(pending)
    notice.textContent = ''
  })
  film.addEventListener('playing', () => {notice.textContent = ''})
  film.addEventListener('ended', () => player.close())
  player.querySelector('#close').onclick = () => player.close()
  player.addEventListener('close', () => {
    ++revision
    clearTimeout(pending)
    film.onerror = null
    film.onloadedmetadata = null
    film.pause()
    film.removeAttribute('src')
    film.load()
    document.documentElement.classList.remove('lock')
    if (trigger) trigger.focus({preventScroll:true})
  })
  document.addEventListener('visibilitychange', () => { if (document.hidden && player.open) film.pause() })
})()
