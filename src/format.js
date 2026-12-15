const parseWrap = input =>
  input
    .split(/\*\*((?:\d{2,4}-)?\d{1,2}-\d{1,2})(?:\s+([^*]+))?\*\*/)
    .flatMap((part, i, arr) => {
      if (i % 3 === 0) return part.trim() || []
      if (i % 3 === 1) return {date: part, remark: (arr[i + 1] ?? '').trim()}
      return []
    })

const eventPattern = /^(\d+:\d+)\s*(\p{RGI_Emoji}\S*)?\s*([^\r\n]*)$/gmv

const parseSchedule = input =>
  [...input.trim().matchAll(eventPattern)].map(([, time, type, summary]) => ({
    time,
    type,
    summary,
  }))

const parsePlan = content =>
  parseWrap(content).flatMap(item => (item.date ? item : parseSchedule(item)))

const formatSchedule = ({
  time,
  type,
  place,
  summary = place,
  toPlace,
  arriveAt,
  info,
  note,
}) => {
  const head = [
    time,
    type,
    summary,
    ...(toPlace ? ['-', toPlace, ...(arriveAt ? [arriveAt, info] : [])] : []),
  ]
    .filter(Boolean)
    .join(' ')

  return note ? `${head}\n${note}` : head
}

const formatPlan = entries =>
  entries
    .flatMap(info =>
      info.date
        ? `**${[info.date, info.remark].filter(Boolean).join(' ')}**`
        : formatSchedule(info),
    )
    .join('\n')

export {parsePlan, formatPlan}
