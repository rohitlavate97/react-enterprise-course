import { useState } from 'react';

/**
 * Demonstrates why list keys must be stable identities, not array indexes.
 *
 * Each row has an uncontrolled <input> (its text lives in the DOM, not in
 * React state). Type a note next to a name, then press "Sort by name" or
 * "Add new joiner at top". With index keys the notes stay at their positions
 * and end up next to the wrong people. With id keys they move with their row.
 */

interface Person {
  id: string;
  name: string;
}

const INITIAL: readonly Person[] = [
  { id: 'e-1057', name: 'Rahul Deshpande' },
  { id: 'e-1042', name: 'Asha Kulkarni' },
  { id: 'e-1094', name: 'Priya Nair' },
];

function NoteList({ people, keyBy }: { people: readonly Person[]; keyBy: 'index' | 'id' }) {
  return (
    <ul className="space-y-1">
      {people.map((person, index) => (
        <li key={keyBy === 'index' ? index : person.id} className="flex items-center gap-2">
          <span className="w-36 text-sm">{person.name}</span>
          <input
            aria-label={`Note for ${person.name}`}
            className="rounded border border-slate-300 px-2 py-1 text-sm"
            placeholder="Type a note"
          />
        </li>
      ))}
    </ul>
  );
}

export function KeysLab() {
  const [people, setPeople] = useState<readonly Person[]>(INITIAL);

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button
          type="button"
          className="rounded bg-slate-800 px-3 py-1.5 text-sm text-white"
          onClick={() => {
            setPeople((current) => current.toSorted((a, b) => a.name.localeCompare(b.name)));
          }}
        >
          Sort by name
        </button>
        <button
          type="button"
          className="rounded bg-slate-800 px-3 py-1.5 text-sm text-white"
          onClick={() => {
            setPeople((current) => [{ id: 'e-1101', name: 'Arjun Mehta' }, ...current]);
          }}
        >
          Add new joiner at top
        </button>
        <button
          type="button"
          className="rounded border border-slate-300 px-3 py-1.5 text-sm"
          onClick={() => {
            setPeople(INITIAL);
          }}
        >
          Reset order
        </button>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <section aria-label="Index keys">
          <h3 className="mb-2 text-sm font-semibold text-red-700">key=&#123;index&#125; (wrong)</h3>
          <NoteList people={people} keyBy="index" />
        </section>
        <section aria-label="Id keys">
          <h3 className="mb-2 text-sm font-semibold text-emerald-700">
            key=&#123;person.id&#125; (right)
          </h3>
          <NoteList people={people} keyBy="id" />
        </section>
      </div>
    </div>
  );
}
