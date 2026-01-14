import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BookService } from '../../services/book.service';

@Component({
  selector: 'app-book-details',
  templateUrl: './book-details.component.html',
  styleUrls: ['./book-details.component.css']
})
export class BookDetailsComponent implements OnInit {
  bookId!: string;
  book: any;
  loading = false;
  error = '';

  constructor(
    private route: ActivatedRoute,
    private bookService: BookService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.bookId = this.route.snapshot.paramMap.get('id') || '';
    if (this.bookId) {
      this.fetchBook();
    }
  }

  fetchBook(): void {
    this.loading = true;
    this.error = '';
    this.bookService.getBookById(this.bookId).subscribe({
      next: (data) => {
        this.book = data;
        this.loading = false;
      },
      error: () => {
        this.error = 'Erreur lors du chargement des détails du livre.';
        this.loading = false;
      }
    });
  }

  getDescription(): string {
    const desc = this.book?.description;
    if (!desc) {
      return 'Aucune description disponible.';
    }
    if (typeof desc === 'string') {
      return desc;
    }
    return desc.value || 'Aucune description disponible.';
  }

  getCoverUrl(): string {
    if (!this.book) {
      return '';
    }
    const coverId =
      this.book.cover_id ||
      (Array.isArray(this.book.covers) && this.book.covers.length > 0
        ? this.book.covers[0]
        : null);

    if (!coverId) {
      return 'https://via.placeholder.com/200x280?text=No+Cover';
    }

    return `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`;
  }

  goBack(): void {
    this.router.navigate(['/']);
  }
}

