import { collection, getDocsFromServer, limit, query, type Firestore } from 'firebase/firestore';

/** A successful server-only unrestricted query can reveal the owner's UI.
 *  This is a capability hint, never the authority for privileged writes. */
export async function currentServerCapability(
  read: () => Promise<{ metadata: { fromCache: boolean; hasPendingWrites: boolean } }>,
  isCurrent: () => boolean,
): Promise<boolean> {
  if (!isCurrent()) return false;
  try {
    const result = await read();
    return isCurrent() && !result.metadata.fromCache && !result.metadata.hasPendingWrites;
  } catch {
    return false;
  }
}

export function discoverCareersOwner(db: Firestore, isCurrent: () => boolean) {
  // Rules are not filters: this query can only succeed for the verified owner,
  // including when the collection is empty or all existing openings are public.
  return currentServerCapability(
    () => getDocsFromServer(query(collection(db, 'careerOpenings'), limit(1))),
    isCurrent,
  );
}
