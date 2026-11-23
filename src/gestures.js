const getMoveInfo = event => {
  const element = event.currentTarget
  const status = event.type === 'pointerup' ? 'settled' : 'moving'
  const prevTop = element.previousElementSibling?.offsetTop
  const nextTop = element.nextElementSibling?.offsetTop
  const movementY = event.clientY - element.offsetTop - element.offsetHeight / 2
  const relativeMovement = // TODO move past 1
    movementY /
    Math.abs(element.offsetTop - (movementY < 0 ? prevTop : nextTop))

  return {status, movementY, relativeMovement}
}

const onDragStart = (event, {onMove}) => {
  const element = event.currentTarget
  const info = getMoveInfo(event)
  const pressTimer = setTimeout(() => {
    element.setPointerCapture(event.pointerId)
    onMove?.(event, info)
  }, 300)
  element.addEventListener(
    'pointerup',
    () => {
      clearTimeout(pressTimer)
      element.releasePointerCapture(event.pointerId)
    },
    {
      once: true,
    },
  )
}

const ref = {}
const onDragMove = (event, {onMove}) => {
  if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
    return
  }

  const needSchedule = !ref.pending
  ref.pending = {
    type: event.type,
    clientY: event.clientY,
    currentTarget: event.currentTarget,
  }
  if (needSchedule) {
    requestAnimationFrame(() => {
      onMove?.(event, getMoveInfo(ref.pending))
      ref.pending = undefined
    })
  }
}

export {onDragStart, onDragMove}
