import ProjectForm from '../ProjectForm'

export default function EditProjectPage({ params }: { params: { projectId: string } }) {
  return <ProjectForm projectId={params.projectId} />
}
