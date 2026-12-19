import {getTripKeys, getTrip, setTrip} from './io'
import {parsePlan, formatPlan} from './format'

const loadTrip = async tripKey => {
  const trips = await getTripKeys()
  const viewingTrip = tripKey || trips[0]
  const data = viewingTrip ? parsePlan(await getTrip(viewingTrip)) : undefined
  return {trips, viewingTrip, data}
}

const createTrip = async ({startDate}) => {
  setTrip(startDate, formatPlan([{date: startDate}]))
  return {viewingTrip: startDate, tripList: [startDate]}
}

const getEdited = (state, key) =>
  key in state.changed ? state.changed[key] : state.initial[key]

const saveTrip = async (data = []) => {
  console.log('Saving trip:', data)
  const updated = data

  const tripKey = updated[0].date
  setTrip(tripKey, formatPlan(updated))
  return updated
}

const transitPattern = /(.+?)\s+(?:-|->|→)\s+(.+?)/g
const expandTransit = values => {
  const [, place, toPlace] =
    Array.from((values.place || '').matchAll(transitPattern))[0] || []
  return place && toPlace ? {...values, place, toPlace} : values
}

const swapped = (items, current, next) =>
  items.map((item, index) =>
    index === current ? items[next] : index === next ? items[current] : item
  )

const getMovedTime = (items, {index, direction, relativeMovement}) => {
  const fallback = direction > 0 ? ['00:00', '23:59'] : ['23:59', '00:00']
  const [fromMinutes, toMinutes] = [items[index], items[index + direction]].map(
    (item, i) =>
      (item?.time ?? fallback[i])
        .split(':')
        .reduce((time, next) => time * 60 + next * 1)
  )
  const moved =
    fromMinutes +
    Math.round((Math.abs(toMinutes - fromMinutes) * relativeMovement) / 10) * 10
  return [moved / 60, moved % 60]
    .map(value => String(Math.floor(value)).padStart(2, '0'))
    .join(':')
}

const nextDay = current => {
  const [year, month, day] = current.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day + 1))
  return date.toISOString().slice(0, 10)
}

const getUpdated = (state, event, info = {}) => {
  const element = event.currentTarget ?? {}
  if (element.type === 'text') {
    return {...state, editInfo: {...state.editInfo, value: element.value}}
  } else if (event.type === 'submit') {
    return {
      ...state, // TODO ? delete if empty summary
      current: state.current.map((item, index) =>
        index === state.editInfo.index
          ? {...item, [state.editInfo.name]: state.editInfo.value}
          : item
      ),
      editInfo: undefined,
    }
  } else if (Math.abs(info.relativeMovement) > 0) {
    const d0 = Math.sign(info.relativeMovement)
    const nextPositionTime = getMovedTime(state.current, {
      index: info.index + d0,
      direction: d0,
      relativeMovement: 0.5 * d0,
    })
    const [fixed, items] =
      Math.abs(info.relativeMovement) > 1
        ? [
            {
              index: info.index + d0,
              relativeMovement: info.relativeMovement - 2 * d0,
            },
            swapped(
              state.current.map((item, index) =>
                index === info.index ? {...item, time: nextPositionTime} : item
              ),
              info.index,
              info.index + d0
            ),
          ]
        : [info, state.current]

    const direction = Math.sign(fixed.relativeMovement)
    const movedTime = getMovedTime(items, {...fixed, direction})

    return {
      ...state,
      ...(Math.abs(info.relativeMovement) > 1 && {current: items}),
      ...(info.status === 'settled' && {
        current: items.map((item, index) =>
          index === fixed.index ? {...item, time: movedTime} : item
        ),
      }),
      moveInfo: info.status === 'settled' ? undefined : {...fixed, movedTime},
    }
  } else if (element.name === 'add-event') {
    const time = getMovedTime(state.current, {
      index: info.index,
      direction: 1,
      relativeMovement: 0.5,
    })
    return {
      ...state,
      current: state.current.flatMap((item, index) =>
        index === info.index ? [item, {time, summary: 'New'}] : [item]
      ),
      editInfo: {index: info.index + 1, name: 'summary', value: 'New'},
    }
  } else if (element.name === 'add-day') {
    const current =
      state.current.findLast(item => item.date)?.date ||
      new Date().toJSON().slice(0, 10)

    return {
      ...state,
      current: state.current.concat({date: nextDay(current)}),
    }
  } else if (info.action === 'edit-event') {
    return {
      ...state,
      editInfo: {
        index: info.index,
        name: 'summary',
        value: state.current?.[info.index]?.summary,
      },
    }
  } else if (element.name === 'schedule-day') {
    return {
      ...state,
      current: state.current.map((item, index) =>
        index !== info.index ? item : {...item, date: element.value}
      ),
    }
  } else if (element.name === 'cancel' && element.type === 'button') {
    return {...state, editInfo: undefined}
  } else if (element.name === 'new-trip') {
    return {
      ...state,
      current: [{date: new Date().toJSON().slice(0, 10)}],
    }
  } else {
    console.debug('To implement', element.type, element.name, info)
  }
  return state
}

export {loadTrip, createTrip, getEdited, saveTrip, getUpdated}
