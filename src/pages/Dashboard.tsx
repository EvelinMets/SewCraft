import { Link } from 'react-router-dom'
import { Card } from '../components/ui'
import { useEquipment, useFabrics, useProjects } from '../lib/data'
import { fmtDate } from '../lib/storage'

export default function Dashboard() {
  const [projects] = useProjects()
  const [fabrics] = useFabrics()
  const [equipment] = useEquipment()
  const recent = [...projects].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 3)

  const sections = [
    ['/measurements', '📐', 'Мои параметры', 'Мерки тела'],
    ['/projects', '👗', 'Мои проекты', `${projects.length} в коллекции`],
    ['/equipment', '🪡', 'Моё оборудование', `${equipment.length} предметов`],
    ['/fabrics', '🧶', 'Справочник тканей', `${fabrics.length} тканей`],
  ]

  return (
    <>
      <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-14">
        {sections.map(([to, icon, title, sub]) => (
          <Link key={to} to={to}>
            <Card onClick={() => {}} className="p-6 h-full">
              <div className="text-4xl mb-4">{icon}</div>
              <h3 className="text-lg">{title}</h3>
              <p className="text-sm text-muted mt-1">{sub}</p>
            </Card>
          </Link>
        ))}
      </section>

      <section>
        <div className="flex items-end justify-between mb-6">
          <h2 className="text-3xl">Последние проекты</h2>
          <Link to="/projects" className="text-sm font-semibold text-accent-dark hover:underline">Все проекты →</Link>
        </div>
        {recent.length === 0 ? (
          <Card className="p-10 text-center text-muted">Здесь появятся ваши проекты. <Link to="/projects" className="text-accent-dark font-semibold underline">Создать первый</Link></Card>
        ) : (
          <div className="grid sm:grid-cols-3 gap-6">
            {recent.map((p) => (
              <Link key={p.id} to="/projects">
                <Card onClick={() => {}} className="overflow-hidden">
                  <div className="aspect-[4/3] bg-sand flex items-center justify-center text-5xl">
                    {p.photos[0] ? <img src={p.photos[0]} alt="" className="w-full h-full object-cover" /> : '👗'}
                  </div>
                  <div className="p-5">
                    <h3 className="text-lg">{p.title}</h3>
                    <div className="text-xs text-muted mt-2">{fmtDate(p.createdAt)}</div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  )
}
