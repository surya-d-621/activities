export interface ActivityGroup {
  id: string
  title: string
  description: string | null
  createdAt: string
  isDeleted: boolean
}

export interface ActivityEntry {
  id: string
  groupId: string
  title: string
  description: string | null
  occurredAt: string | null
  createdAt: string
  isDeleted: boolean

  labels?: ActivityLabel[]
  tags?: ActivityTag[]
  references?: ActivityReference[]
}

export interface ActivityLabel {
  id: string
  entryId: string
  label: string
}

export interface ActivityTag {
  id: string
  entryId: string
  tag: string
}

export interface ActivityReference {
  id: string
  entryId: string
  referencedType: string
  referencedId: string
}
