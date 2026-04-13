import { Injectable, signal, effect, computed } from '@angular/core';
import { Todo } from '../models/todo.model';

export type TodoFilter = 'all' | 'active' | 'done';

@Injectable({
  providedIn: 'root' 
})
export class TodoService {
  private readonly STORAGE_KEY = 'todo_app_data';
  
  private todosSignal = signal<Todo[]>(this.loadFromDisk());
  
  filter = signal<TodoFilter>('all');

  todos = this.todosSignal.asReadonly();

  totalCount = computed(() => this.todosSignal().length);
  completedCount = computed(() => this.todosSignal().filter(t => t.isCompleted).length);
  pendingCount = computed(() => this.totalCount() - this.completedCount());

  filteredTodos = computed(() => {
    const allTodos = this.todosSignal();
    const currentFilter = this.filter();

    if (currentFilter === 'active') {
      return allTodos.filter(t => !t.isCompleted);
    } else if (currentFilter === 'done') {
      return allTodos.filter(t => t.isCompleted);
    }
    return allTodos; 
  });

  constructor() {
    effect(() => {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.todosSignal()));
    });
  }

  private loadFromDisk(): Todo[] {
    const data = localStorage.getItem(this.STORAGE_KEY);
    try {
      return data ? JSON.parse(data) : [];
    } catch {
      return []; 
    }
  }


  add(title: string) {
    if (!title.trim()) return;
    const newTodo: Todo = {
      id: crypto.randomUUID(), 
      title: title.trim(),
      isCompleted: false
    };
    this.todosSignal.update(all => [newTodo, ...all]);
  }

  updateTitle(id: string, newTitle: string) {
    this.todosSignal.update(all => 
      all.map(t => t.id === id ? { ...t, title: newTitle.trim() } : t)
    );
  }

  toggle(id: string) {
    this.todosSignal.update(all => 
      all.map(t => t.id === id ? { ...t, isCompleted: !t.isCompleted } : t)
    );
  }

  delete(id: string) {
    this.todosSignal.update(all => all.filter(t => t.id !== id));
  }

  clearCompleted() {
    this.todosSignal.update(all => all.filter(t => !t.isCompleted));
  }

  markAllAs(completed: boolean) {
    this.todosSignal.update(all => all.map(t => ({ ...t, isCompleted: completed })));
  }
}