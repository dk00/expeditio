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

const PlanActions = ({editInfo, onChange}) => {
  const [action, setAction] = useState('top')
  const overideAction = editInfo ? 'edit' : action

  return (
    <div class={css(actionsStyle)}>
      {editInfo ? (
        <EditForm info={editInfo} onChange={onChange} />
      ) : (
        overideAction === 'top' && (
          <>
            <button name="new-trip" type="button" onClick={onChange}>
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

const scheduleItemStyle = {
  margin: '0 0.5em',
  padding: '0.5em',
  userSelect: 'none',
  background: '#000',
  borderTop: '1px solid #333',
}

const ScheduleItem = ({time, type = '', place, summary = place, ...rest}) => (
  <div class={css(scheduleItemStyle)} {...rest}>
    {time} {type} {summary}
  </div>
)

const dayHeadStyle = {
  margin: '0 0.5em',
  padding: '0.5em',
  input: {
    marginRight: '0.5em',
    padding: '0',
    width: '6.5em',
    border: 'none',
    background: 'transparent',
    fontSize: '100%',
    fontFamily: 'inherit',
  }
}

const Schedule = ({data, editingIndex, newNode, onClick, onGesture}) => (
  <div>
    {data.map((item, index) => (
      <div
        key={item.initialIndex} // TODO move gesture to inner grip
        onPointerDown={event => onGesture(event, {index})}
        onPointerMove={event => onGesture(event, {index})}
        onPointerUp={event => onGesture(event, {index})}
      >
        {editingIndex === index ? (
          newNode
        ) : item.date ? (
          <div class={css(dayHeadStyle)}>
            <input type="date" name={`date-${index}`} defaultValue={item.date} />

            {item.remark}
            <button
              type="button"
              name="add-event"
              onClick={event => onClick?.(event, {index})}
            >
              ＋
            </button>
          </div>
        ) : (
          <ScheduleItem
            {...item}
            onClick={event => onClick?.(event, {action: 'edit-event', index})}
          />
        )}
      </div>
    ))}
    <button type="button" name="add-day" onClick={onClick}>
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
      window.debugValue = data
      setScuedule({
        current: data.map((item, initialIndex) => ({...item, initialIndex})),
      })
    })
  }, [collection.viewingTrip])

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
    <div class={css({background: '#222'})}>
      {scuedule.current ? (
        <Schedule
          data={scuedule.current}
          editingIndex={scuedule.moveInfo?.index ?? scuedule.editInfo?.index}
          newNode={
            scuedule.moveInfo ? (
              <ScheduleItem
                style={{
                  transform: `translateY(${scuedule.moveInfo.movementY}px)`,
                }}
                {...scuedule.current[scuedule.moveInfo.index]}
                time={scuedule.moveInfo.movedTime}
              />
            ) : (
              scuedule.editInfo && (
                <ScheduleItem
                  {...scuedule.current[scuedule.editInfo.index]}
                  summary={scuedule.editInfo.value}
                />
              )
            )
          }
          onGesture={onGesture}
          onClick={onChange}
        />
      ) : (
        'click to create new trip'
      )}
      <PlanActions
        collection={collection}
        editInfo={scuedule.editInfo}
        onChange={onChange}
      />
    </div>
  )
}

export default Plan
