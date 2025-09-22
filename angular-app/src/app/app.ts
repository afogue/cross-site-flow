import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="app-container">
      <div class="header">
        <h1>Todo Form (Angular)</h1>
        <p>Fill out the form below and click Submit to send data back to React app</p>
      </div>

      <div class="form-container">
        <form [formGroup]="todoForm" (ngSubmit)="onSubmit()" class="todo-form">
          <div class="form-group">
            <label for="title">Title *</label>
            <input 
              type="text" 
              id="title" 
              formControlName="title" 
              placeholder="Enter todo title"
              [class.error]="todoForm.get('title')?.invalid && todoForm.get('title')?.touched"
            >
            <div class="error-message" *ngIf="todoForm.get('title')?.invalid && todoForm.get('title')?.touched">
              Title is required
            </div>
          </div>

          <div class="form-group">
            <label for="description">Description</label>
            <textarea 
              id="description" 
              formControlName="description" 
              rows="4"
              placeholder="Enter todo description (optional)"
            ></textarea>
          </div>

          <div class="form-group">
            <label for="priority">Priority *</label>
            <select 
              id="priority" 
              formControlName="priority"
              [class.error]="todoForm.get('priority')?.invalid && todoForm.get('priority')?.touched"
            >
              <option value="">Select priority</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
            <div class="error-message" *ngIf="todoForm.get('priority')?.invalid && todoForm.get('priority')?.touched">
              Priority is required
            </div>
          </div>

          <div class="form-actions">
            <button 
              type="submit" 
              [disabled]="todoForm.invalid || isSubmitting"
              class="submit-btn"
            >
              {{ isSubmitting ? 'Submitting...' : 'Submit & Close' }}
            </button>
            
            <button 
              type="button" 
              (click)="onCancel()"
              class="cancel-btn"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>

      <div class="info">
        <p><strong>Note:</strong> This form will send data back to the React app and then close automatically.</p>
      </div>
    </div>
  `,
  styles: [`
    .app-container {
      max-width: 600px;
      margin: 0 auto;
      padding: 2rem;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }

    .header {
      text-align: center;
      margin-bottom: 2rem;
    }

    .header h1 {
      color: #dd0031;
      font-size: 2.5rem;
      margin-bottom: 0.5rem;
    }

    .header p {
      color: #666;
      font-size: 1.1rem;
    }

    .form-container {
      background: #f9f9f9;
      border-radius: 8px;
      padding: 2rem;
      margin-bottom: 1rem;
    }

    .todo-form {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .form-group {
      display: flex;
      flex-direction: column;
    }

    .form-group label {
      font-weight: 600;
      margin-bottom: 0.5rem;
      color: #333;
      font-size: 0.9rem;
    }

    .form-group input,
    .form-group textarea,
    .form-group select {
      padding: 12px;
      border: 2px solid #ddd;
      border-radius: 4px;
      font-size: 16px;
      transition: border-color 0.3s ease;
      background: white;
    }

    .form-group input:focus,
    .form-group textarea:focus,
    .form-group select:focus {
      outline: none;
      border-color: #dd0031;
    }

    .form-group input.error,
    .form-group select.error {
      border-color: #e74c3c;
      background-color: #fdf2f2;
    }

    .form-group textarea {
      resize: vertical;
      min-height: 100px;
    }

    .error-message {
      color: #e74c3c;
      font-size: 0.875rem;
      margin-top: 0.25rem;
      font-weight: 500;
    }

    .form-actions {
      display: flex;
      gap: 1rem;
      justify-content: center;
      margin-top: 1rem;
    }

    .submit-btn,
    .cancel-btn {
      padding: 12px 24px;
      border: none;
      border-radius: 4px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      min-width: 140px;
    }

    .submit-btn {
      background-color: #dd0031;
      color: white;
    }

    .submit-btn:hover:not(:disabled) {
      background-color: #c8002b;
      transform: translateY(-1px);
    }

    .submit-btn:disabled {
      background-color: #ccc;
      cursor: not-allowed;
      transform: none;
    }

    .cancel-btn {
      background-color: #6c757d;
      color: white;
    }

    .cancel-btn:hover {
      background-color: #545b62;
      transform: translateY(-1px);
    }

    .info {
      text-align: center;
      padding: 1rem;
      background: #e9ecef;
      border-radius: 4px;
      color: #495057;
    }

    .info p {
      margin: 0;
      font-size: 0.9rem;
    }

    @media (max-width: 768px) {
      .app-container {
        padding: 1rem;
      }
      
      .form-container {
        padding: 1.5rem;
      }
      
      .header h1 {
        font-size: 2rem;
      }
      
      .form-actions {
        flex-direction: column;
      }
      
      .submit-btn,
      .cancel-btn {
        width: 100%;
      }
    }
  `],
})
export class App implements OnInit, OnDestroy {
  todoForm!: FormGroup;
  isSubmitting = false;

  constructor(private fb: FormBuilder) {}

  ngOnInit() {
    this.initializeForm();
    this.listenForInitialData();
    this.handleWindowBeforeUnload();
  }

  ngOnDestroy() {
    // Clean up any listeners if needed
  }

  private initializeForm() {
    this.todoForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(2)]],
      description: [''],
      priority: ['', Validators.required]
    });
  }

  private listenForInitialData() {
    // Listen for potential auto-fill data from React app
    window.addEventListener('message', (event) => {
      if (event.origin !== 'http://localhost:5173') {
        return;
      }

      if (event.data.type === 'AUTO_FILL_TODO_FORM' && event.data.payload) {
        this.autoFillForm(event.data.payload);
      }
    });
  }

  private autoFillForm(data: any) {
    // Auto-fill form with data from React
    console.log('Received auto-fill data:', data);
    
    if (data.title) this.todoForm.patchValue({ title: data.title });
    if (data.description) this.todoForm.patchValue({ description: data.description });
    if (data.priority) this.todoForm.patchValue({ priority: data.priority });
    
    // Mark form as dirty since we've populated it with data
    this.todoForm.markAsDirty();
    
    // Optional: Show a brief notification that form was pre-filled
    // You could add a toast notification here if desired
  }

  private handleWindowBeforeUnload() {
    // Handle case where user closes window without submitting
    // Use both beforeunload and unload for better reliability
    const sendClosingMessage = () => {
      if (this.todoForm.dirty && !this.isSubmitting) {
        // Send message that window is being closed without saving
        if (window.opener && !window.opener.closed) {
          try {
            window.opener.postMessage(
              {
                type: 'ANGULAR_WINDOW_CLOSED',
                payload: { saved: false, reason: 'User closed window' }
              },
              'http://localhost:5173'
            );
          } catch (error) {
            console.log('Could not send message to parent window');
          }
        }
      }
    };

    window.addEventListener('beforeunload', sendClosingMessage);
    window.addEventListener('unload', sendClosingMessage);
    
    // Also send periodic heartbeat to parent so it knows we're alive
    setInterval(() => {
      if (window.opener && !window.opener.closed) {
        try {
          window.opener.postMessage(
            {
              type: 'ANGULAR_WINDOW_HEARTBEAT',
              payload: { timestamp: Date.now() }
            },
            'http://localhost:5173'
          );
        } catch (error) {
          // Parent window might be closed, ignore error
        }
      }
    }, 1000);
  }

  onSubmit() {
    if (this.todoForm.valid) {
      this.isSubmitting = true;

      // Get form data
      const todoData = {
        title: this.todoForm.value.title,
        description: this.todoForm.value.description || '',
        priority: this.todoForm.value.priority,
        timestamp: new Date().toISOString()
      };

      // Send data back to React app
      if (window.opener) {
        window.opener.postMessage(
          {
            type: 'TODO_FORM_DATA',
            payload: todoData
          },
          'http://localhost:5173'
        );

        // Close window after a short delay to ensure message is received
        setTimeout(() => {
          window.close();
        }, 100);
      } else {
        // Fallback if no opener window
        alert('Form submitted! (No parent window found to send data to)');
        this.isSubmitting = false;
      }
    } else {
      // Mark all fields as touched to show validation errors
      Object.keys(this.todoForm.controls).forEach(key => {
        this.todoForm.get(key)?.markAsTouched();
      });
    }
  }

  onCancel() {
    // Send cancellation message and close window
    if (window.opener) {
      window.opener.postMessage(
        {
          type: 'ANGULAR_WINDOW_CLOSED',
          payload: { saved: false, reason: 'User cancelled' }
        },
        'http://localhost:5173'
      );
    }
    
    window.close();
  }
}
