import { Component, signal } from '@angular/core';
import { TodoService } from './service/todo.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  standalone: false,
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('TODO-App');
 
  newTaskTitle = '';

  constructor(public todoService: TodoService) {}

  onAddTodo() {
    if (this.newTaskTitle.trim()) {
      this.todoService.add(this.newTaskTitle);
      this.newTaskTitle = '';
    }
  }

  updateTask(id: string, event: any) {
    const newTitle = event.target.innerText;
    if (newTitle.trim()) {
      this.todoService.updateTitle(id, newTitle);
    }
  }
}
