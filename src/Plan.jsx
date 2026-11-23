import {css} from '@emotion/css'
import {useState, useEffect} from 'preact/hooks'

import {loadTrip, getUpdated} from './trip'
import {onDragStart, onDragMove} from './gestures'
import EditForm from './EditForm'

const actionsStyle = {
  position: 'fixed',
  bottom: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '100%',
  '> button, input': {
    margin: '0 0.5em 0.5em',
    fontSize: '1.5em',
  },
  '> button': {
    padding: '0.25em',
    background: '#c60',
    border: 'none',
    borderRadius: '0.5em',
  },
}

const PlanActions = ({editing, onCreate, onChange, onCancel, onSave}) => {
  const [action, setAction] = useState('top')
  const overideAction = editing ? 'edit' : action

  return (
    <div class={css(actionsStyle)}>
      {editing ? (
        <EditForm
          editing={editing}
          onChange={onChange}
          onCancel={onCancel}
          onSave={onSave}
        />
      ) : (
        overideAction === 'top' && (
          <>
            <button type="button" aria-label="New Trip" onClick={onCreate}>
              ✨
            </button>
            <button type="button" onClick={() => setAction('list')}>
              📋
            </button>
          </>
        )
      )}
    </div>
  )
}

const ScheduleItem = ({
  type,
  time,
  place,
  toPlace,
  arriveAt,
  note,
  ...rest
}) => (
  <div {...rest}>
    {type} {time} {place} {toPlace && ' - '} {toPlace} {arriveAt} {note}
  </div>
)

const Schedule = ({data, editingIndex, newNode, onEdit, onGesture}) => (
  <div>
    {data.map((item, index) => (
      <div
        key={item.initialIndex}
        onPointerDown={event => onGesture(event, {index})}
        onPointerMove={event => onGesture(event, {index})}
        onPointerUp={event => onGesture(event, {index})}
      >
        {editingIndex === index ? (
          newNode
        ) : item.date ? (
          <>
            {item.date} {item.remark}{' '}
            <button
              type="button"
              onClick={event => {
                event.stopPropagation()
                onEdit?.(event, {type: 'add-event', index})
              }}
            >
              ＋
            </button>
          </>
        ) : (
          <ScheduleItem {...item} />
        )}
      </div>
    ))}
    <button
      type="button"
      onClick={event => onEdit?.(event, {type: 'add-day', index: data.length})}
    >
      ＋
    </button>
  </div>
)

const Plan = () => {
  const [collection, setCollection] = useState(() => ({}))
  const [scuedule, setScuedule] = useState({})
  useEffect(() => {
    loadTrip(collection.viewingTrip).then(({trips, viewingTrip, data}) => {
      setCollection({trips, viewingTrip})
      setScuedule({
        current: data.map((item, initialIndex) => ({...item, initialIndex})),
      })
    })
  }, [collection.viewingTrip])
  const create = () => {}
  const cancel = () => {}
  const save = async () => {}

  const onChange = (event, info) => {
    setScuedule(state => getUpdated(state, event, info))
  }
  const onGesture = (event, {index}) => {
    const handler = event.type === 'pointerdown' ? onDragStart : onDragMove
    handler(event, {
      onMove: (_, info) => onChange(_, {...info, index}),
    })
  }

  return (
    <div>
      {scuedule.current ? (
        <Schedule
          data={scuedule.current}
          editingIndex={scuedule.moveInfo?.index}
          newNode={
            scuedule.moveInfo && (
              <ScheduleItem
                style={{
                  transform: `translateY(${scuedule.moveInfo.movementY}px)`,
                }}
                {...scuedule.current[scuedule.moveInfo.index]}
                time={scuedule.moveInfo.movedTime}
              />
            )
          }
          onGesture={onGesture}
          onChange={onChange}
        />
      ) : (
        'click to create new trip'
      )}
      <PlanActions
        collection={collection}
        onCreate={create}
        onCancel={cancel}
        onSave={save}
      />
    </div>
  )
}

export default Plan
