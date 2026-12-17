import { createContext, useContext } from 'react';
import type { AdminClientRepository, ClientRepository, EditorRepository, TeacherClientRepository } from './api-repository-interface';

export const ClientRepoContext = createContext<ClientRepository | null>(null);
export const ClientRepoProvider = ClientRepoContext.Provider;
export const useClientRepo = (): ClientRepository => {
  const repo = useContext(ClientRepoContext);
  if (!repo) throw new Error('ClientRepoContext not provided');
  return repo;
};


export const AdminRepoContext = createContext<AdminClientRepository | null>(null);
export const AdminRepoProvider = AdminRepoContext.Provider;
/** The admin repository, or null in an app that has none. */
export const useOptionalAdminRepo = (): AdminClientRepository | null => useContext(AdminRepoContext);
export const useAdminRepo = (): AdminClientRepository => {
  const repo = useContext(AdminRepoContext);
  if (!repo) throw new Error('AdminRepoContext not provided');
  return repo;
};

/** The teacher pages' repository (#573), or null in an app that has none. */
export const TeacherRepoContext = createContext<TeacherClientRepository | null>(null);
export const TeacherRepoProvider = TeacherRepoContext.Provider;
export const useOptionalTeacherRepo = (): TeacherClientRepository | null => useContext(TeacherRepoContext);
export const useTeacherRepo = (): TeacherClientRepository => {
  const repo = useContext(TeacherRepoContext);
  if (!repo) throw new Error('TeacherRepoContext not provided');
  return repo;
};

/** What the competition and problem editors write through: the teacher's
 *  routes on the teacher pages, which provide them here, the organisers'
 *  everywhere else. */
export const EditorRepoContext = createContext<EditorRepository | null>(null);
export const EditorRepoProvider = EditorRepoContext.Provider;
export const useEditorRepo = (): EditorRepository => {
  const editor = useContext(EditorRepoContext);
  const admin = useContext(AdminRepoContext);
  const repo = editor ?? admin;
  if (!repo) throw new Error('Neither EditorRepoContext nor AdminRepoContext provided');
  return repo;
};
