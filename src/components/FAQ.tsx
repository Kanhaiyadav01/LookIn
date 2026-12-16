import { Plus } from 'lucide-react'
import { Fox } from './Fox'

const topics = [
  {
    id: 'habits',
    title: 'Getting started',
    questions: [
      [
        'Is LockIn free?',
        'Yes. Habit tracking, analytics, journaling and backups are all free. You can start without an account.',
      ],
      [
        'How do I set up my first routine?',
        'Choose Start tracking, pick the study routine or an empty list, then set your start date. Open Today to see what’s scheduled.',
      ],
      [
        'Can I choose my own habits?',
        'Yes. In Habits, choose New habit to set a target and pick your days. You can also edit the starter habits or archive ones you no longer need.',
      ],
      [
        'How do I plan a rest day?',
        'Edit the habit and deselect the weekdays you want off. For example, if you run on Mondays and Thursdays, only those two days count toward your streak.',
      ],
    ],
  },
  {
    id: 'progress',
    title: 'Progress & data',
    questions: [
      [
        'What happens if I miss a day?',
        'After midnight, LockIn counts any unmarked habits from the day before as missed. If you forgot to check in, open Calendar and select the day’s cell to correct it.',
      ],
      [
        'How does my streak work?',
        'Complete every habit scheduled for a day to extend your overall streak. Each habit also has its own streak. Days off never break either streak.',
      ],
      [
        'Where does LockIn save my journal?',
        'Your journal and habit history stay in this browser. Clearing site data can erase them, so keep a JSON backup somewhere private.',
      ],
      [
        'How do I move to another device?',
        'In Settings, choose Export JSON. On your new device, choose Import JSON, select the backup and review it before confirming. Restoring replaces the data in that browser.',
      ],
    ],
  },
]

export function FAQ() {
  return (
    <section
      className="land-section faq"
      id="faq"
      aria-labelledby="faq-heading"
    >
      <div className="wrap">
        <h2 id="faq-heading">
          Common <em>questions.</em>
        </h2>
        {topics.map(({ id, title, questions }, group) => (
          <div className="faq-group" key={id}>
            <div className="faq-topic">
              <span className="faq-number" aria-hidden="true">
                {String(group + 1).padStart(2, '0')}
              </span>
              <h3>{title}</h3>
              <span className="faq-count">{questions.length} questions</span>
            </div>
            <div className="faq-list">
              {group === 0 && <Fox place="faq" />}
              {questions.map(([question, answer], index) => (
                <details
                  key={question}
                  name={id}
                  open={group === 0 && index === 0}
                >
                  <summary>
                    {question}
                    <span>
                      <Plus aria-hidden="true" />
                    </span>
                  </summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
