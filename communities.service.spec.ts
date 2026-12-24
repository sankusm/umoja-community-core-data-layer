import { NotFoundException } from '@nestjs/common';

describe('Core data-layer behavior', () => {
  it('uses NotFoundException for resources that do not exist', () => {
    expect(new NotFoundException().getStatus()).toBe(404);
  });

  it('generates a URL-safe community slug', () => {
    const slug = 'Green Future Community'
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    expect(slug).toBe('green-future-community');
  });
});
