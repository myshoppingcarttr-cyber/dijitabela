const navToggle = document.querySelector('.navToggle')
const nav = document.querySelector('.nav')

function toggleMenu(open) {
  nav.classList.toggle('open', open)
  navToggle.setAttribute('aria-expanded', String(open))
}
if (navToggle && nav) {
  navToggle.addEventListener('click', () => toggleMenu(navToggle.getAttribute('aria-expanded') === 'false'))
  nav.addEventListener('click', event => {
    if (event.target.closest('a')) toggleMenu(false)
  })
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      toggleMenu(false)
      navToggle.focus()
    }
  })
}

const dialog = document.querySelector('#contact')
const form = document.querySelector('#demo-form')
if (dialog && form) {
  const type = form.elements.namedItem('type')
  const time = form.elements.namedItem('time')
  const status = form.querySelector('[role=status]')
  document.querySelectorAll('[data-contact]').forEach(button => {
    button.addEventListener('click', () => {
      form.reset()
      status.textContent = ''
      const preset = ['Yüz yüze', 'Çevrim içi'].find(option => button.textContent.startsWith(option))
      if (preset) type.value = preset
      dialog.showModal()
      const firstField = preset ? time : type
      firstField.focus()
    })
  })
  form.addEventListener('submit', event => {
    event.preventDefault()
    status.textContent = ['Örnek görüşme planınız', type.value, time.value].join(' · ')
  })
}

const stageButtons = [...document.querySelectorAll('[data-stage]')]
function showStage(value) {
  for (const button of stageButtons) {
    const active = button.dataset.stage === value
    button.setAttribute('aria-pressed', String(active))
    document.getElementById(button.getAttribute('aria-controls')).hidden = !active
  }
}
stageButtons.forEach(button => button.addEventListener('click', () => showStage(button.dataset.stage)))
document.querySelectorAll('[data-stage-jump]').forEach(link => {
  link.addEventListener('click', () => showStage(link.dataset.stageJump))
})

const topics = [...document.querySelectorAll('[data-topic]')]
function filterTopics(topic) {
  for (const button of topics) {
    button.setAttribute('aria-pressed', String(button.dataset.topic === topic))
  }
  let visible = 0
  for (const entry of document.querySelectorAll('[data-entry]')) {
    entry.hidden = topic !== 'all' && entry.dataset.entry !== topic
    if (!entry.hidden) visible += 1
  }
  document.querySelector('[data-count]').textContent = visible + ' soru'
}
topics.forEach(button => button.addEventListener('click', () => filterTopics(button.dataset.topic)))
document.querySelectorAll('[data-topic-jump]').forEach(link => {
  link.addEventListener('click', () => filterTopics(link.dataset.topicJump))
})

