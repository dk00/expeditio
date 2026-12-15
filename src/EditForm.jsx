const isDate = editing => 0

const EditForm = ({info, onChange}) => (
  <form
    autocomplete="off"
    onSubmit={event => {
      event.preventDefault()
      onChange(event, info)
    }}
  >
    {isDate(info) ? (
      ['date', 'remark'].map(field => (
        <input
          type={field === 'date' ? 'date' : 'text'}
          name={field}
          defaultValue={info.initial?.[field] || info.changed?.[field] || ''}
          onInput={onChange}
        />
      ))
    ) : (
      <input
        type="text"
        name="summary"
        defaultValue={info.value}
        onInput={onChange}
      />
    )}
    <div>
      <button name="cancel" type="button" onClick={onChange}>
        ⬅
      </button>
      <button name="save" type="submit">
        ✔
      </button>
    </div>
  </form>
)

export default EditForm
