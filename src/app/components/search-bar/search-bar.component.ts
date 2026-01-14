import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'app-search-bar',
  templateUrl: './search-bar.component.html',
  styleUrls: ['./search-bar.component.css']
})
export class SearchBarComponent {
  title = '';
  year = '';
  author = '';
  isbn = '';
  keywords = '';

  @Output() search = new EventEmitter<{
    title: string;
    author: string;
    isbn: string;
    keywords: string;
    year: string;
  }>();

  onSearch(): void {
    this.search.emit({
      title: this.title.trim(),
      author: this.author.trim(),
      isbn: this.isbn.trim(),
      keywords: this.keywords.trim(),
      year: this.year.trim()
    });
  }

  onClear(): void {
    this.title = '';
    this.author = '';
    this.isbn = '';
    this.keywords = '';
    this.year = '';

    this.search.emit({
      title: '',
      author: '',
      isbn: '',
      keywords: '',
      year: ''
    });
  }
}

