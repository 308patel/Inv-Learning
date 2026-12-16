import request from 'supertest';
import app from '../app';
import { sequelize, ensureDatabaseExists } from '../config/database';

beforeAll(async () => {
  // Ensure we are operating in test mode
  process.env.NODE_ENV = 'test';
  await ensureDatabaseExists();
  // Sync test DB, recreating all tables
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

describe('Music App Backend API Integration Tests', () => {
  // Shared test variables
  let listenerToken: string;
  let artistToken: string;
  let anotherArtistToken: string;
  let adminToken: string;

  let albumId: number;
  let trackId: number;
  let playlistId: number;

  const testTrackPayload = {
    title: 'Imagine',
    duration: 183,
    audioUrl: 'http://example.com/audio/imagine.mp3',
    coverUrl: 'http://example.com/covers/imagine.jpg',
    genre: 'Rock'
  };

  describe('1. Authentication Module', () => {
    // Branch 1: Happy path registration
    it('should successfully register a listener user (201)', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'John Listener',
          email: 'listener@test.com',
          password: 'password123',
          role: 'listener'
        });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('status', 201);
      expect(res.body).toHaveProperty('message');
      expect(res.body).toHaveProperty('data');
      expect(res.body.error).toBeUndefined();
      expect(res.body.data).toHaveProperty('id');
      expect(res.body.data.email).toBe('listener@test.com');
    });

    it('should successfully register an artist user (201)', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Paul Artist',
          email: 'artist@test.com',
          password: 'password123',
          role: 'artist'
        });

      expect(res.status).toBe(201);
      expect(res.body.data).toHaveProperty('id');
    });

    it('should successfully register another artist user (201)', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'George Artist',
          email: 'artist2@test.com',
          password: 'password123',
          role: 'artist'
        });

      expect(res.status).toBe(201);
    });

    it('should successfully register an admin user (201)', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Ringo Admin',
          email: 'admin@test.com',
          password: 'password123',
          role: 'admin'
        });
      expect(res.status).toBe(201);
    });

    // Branch 7: Structural state collision (Duplicates)
    it('should fail to register with an existing email (400)', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Duplicate User',
          email: 'listener@test.com',
          password: 'password123',
          role: 'listener'
        });

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('status', 400);
      expect(res.body).toHaveProperty('message');
      expect(res.body).toHaveProperty('error');
      expect(res.body.data).toBeUndefined();
    });

    // Branch 2 & 3: Missing fields & invalid formatting
    it('should fail registration due to validation error - missing email (422)', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'No Email',
          password: 'password123',
          role: 'listener'
        });

      expect(res.status).toBe(422);
      expect(res.body).toHaveProperty('status', 422);
      expect(res.body).toHaveProperty('error');
      expect(res.body.data).toBeUndefined();
    });

    it('should fail registration due to validation error - invalid role (422)', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Bad Role',
          email: 'badrole@test.com',
          password: 'password123',
          role: 'superstar'
        });

      expect(res.status).toBe(422);
      expect(res.body.error).toBeDefined();
    });

    // Branch 1: Happy path login
    it('should successfully login and retrieve JWT (200)', async () => {
      // Listener Login
      let res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'listener@test.com', password: 'password123' });
      console.log('LOGIN RESP:', res.status, res.body);
      expect(res.status).toBe(200);
      expect(res.body.data).toHaveProperty('token');
      listenerToken = res.body.data.token;

      // Artist Login
      res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'artist@test.com', password: 'password123' });
      artistToken = res.body.data.token;

      // Another Artist Login
      res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'artist2@test.com', password: 'password123' });
      anotherArtistToken = res.body.data.token;

      // Admin Login
      res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'admin@test.com', password: 'password123' });
      adminToken = res.body.data.token;
    });

    // Branch 5: Unauthenticated State / Wrong Password
    it('should fail login with incorrect credentials (401)', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'listener@test.com', password: 'wrongpassword' });

      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty('status', 401);
      expect(res.body).toHaveProperty('error');
    });

    // Profile retrieval
    it('should retrieve own profile details (200)', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${listenerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.email).toBe('listener@test.com');
    });

    it('should fail profile retrieval if unauthenticated (401)', async () => {
      const res = await request(app).get('/api/auth/me');
      expect(res.status).toBe(401);
      expect(res.body.error).toBeDefined();
    });

    // Admin Artist Creation & Listing Tests
    describe('Admin Artist Creation & Listing', () => {
      it('should allow admin to create a new artist (201)', async () => {
        const res = await request(app)
          .post('/api/auth/artists')
          .set('Authorization', `Bearer ${adminToken}`)
          .send({
            name: 'Created Artist',
            email: 'created_artist@test.com',
            password: 'password123'
          });

        expect(res.status).toBe(201);
        expect(res.body.data).toHaveProperty('id');
        expect(res.body.data.role).toBe('artist');
        expect(res.body.data.email).toBe('created_artist@test.com');
      });

      it('should block non-admin from creating an artist (403)', async () => {
        const res = await request(app)
          .post('/api/auth/artists')
          .set('Authorization', `Bearer ${listenerToken}`)
          .send({
            name: 'Forbidden Artist',
            email: 'forbidden_artist@test.com',
            password: 'password123'
          });

        expect(res.status).toBe(403);
        expect(res.body.error).toBeDefined();
      });

      it('should fail validation when name is missing (422)', async () => {
        const res = await request(app)
          .post('/api/auth/artists')
          .set('Authorization', `Bearer ${adminToken}`)
          .send({
            email: 'invalid_artist@test.com',
            password: 'password123'
          });

        expect(res.status).toBe(422);
        expect(res.body.error).toBeDefined();
      });

      it('should fail when creating artist with existing email (400)', async () => {
        const res = await request(app)
          .post('/api/auth/artists')
          .set('Authorization', `Bearer ${adminToken}`)
          .send({
            name: 'Duplicate Artist',
            email: 'listener@test.com',
            password: 'password123'
          });

        expect(res.status).toBe(400);
        expect(res.body.error).toBeDefined();
      });

      it('should allow any authenticated user to retrieve all artists (200)', async () => {
        const res = await request(app)
          .get('/api/auth/artists')
          .set('Authorization', `Bearer ${listenerToken}`);

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body.data)).toBe(true);
        expect(res.body.data.length).toBeGreaterThan(0);
        const hasCreatedArtist = res.body.data.some((a: any) => a.email === 'created_artist@test.com');
        expect(hasCreatedArtist).toBe(true);
      });
    });
  });

  describe('2. Album Module', () => {
    // Branch 1: Create album (happy path)
    it('should allow artists to create an album (201)', async () => {
      const res = await request(app)
        .post('/api/albums')
        .set('Authorization', `Bearer ${artistToken}`)
        .send({
          title: 'Abbey Road',
          coverUrl: 'http://example.com/covers/abbeyroad.jpg'
        });

      expect(res.status).toBe(201);
      expect(res.body.data).toHaveProperty('id');
      albumId = res.body.data.id;
    });

    // Branch 6: Access control violations (Listener creating album)
    it('should prevent listeners from creating albums (403)', async () => {
      const res = await request(app)
        .post('/api/albums')
        .set('Authorization', `Bearer ${listenerToken}`)
        .send({
          title: 'White Album',
          coverUrl: 'http://example.com/covers/whitealbum.jpg'
        });

      expect(res.status).toBe(403);
      expect(res.body.status).toBe(403);
      expect(res.body.error).toBeDefined();
    });

    it('should list all albums (200)', async () => {
      const res = await request(app)
        .get('/api/albums')
        .set('Authorization', `Bearer ${listenerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThan(0);
      expect(res.body.data[0]).toHaveProperty('artist');
    });

    it('should retrieve a specific album by id (200)', async () => {
      const res = await request(app)
        .get(`/api/albums/${albumId}`)
        .set('Authorization', `Bearer ${listenerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe('Abbey Road');
    });

    // Branch 4: Target entity absent
    it('should return 404 for non-existent album (404)', async () => {
      const res = await request(app)
        .get('/api/albums/99999')
        .set('Authorization', `Bearer ${listenerToken}`);

      expect(res.status).toBe(404);
      expect(res.body.error).toBeDefined();
    });
  });

  describe('3. Track Module', () => {
    // Branch 1: Create track (happy path)
    it('should allow artists to create a track and assign it to their album (201)', async () => {
      const res = await request(app)
        .post('/api/tracks')
        .set('Authorization', `Bearer ${artistToken}`)
        .send({
          ...testTrackPayload,
          albumId
        });

      expect(res.status).toBe(201);
      expect(res.body.data).toHaveProperty('id');
      trackId = res.body.data.id;
    });

    // Branch 6: Access control (Assigning track to someone else's album)
    it('should prevent artists from adding tracks to another artist album (403)', async () => {
      const res = await request(app)
        .post('/api/tracks')
        .set('Authorization', `Bearer ${anotherArtistToken}`)
        .send({
          ...testTrackPayload,
          title: 'Something Else',
          albumId // Owned by artistId, not anotherArtistId
        });

      expect(res.status).toBe(403);
      expect(res.body.error).toBeDefined();
    });

    it('should list tracks with pagination and fuzzy title filter (200)', async () => {
      const res = await request(app)
        .get('/api/tracks?title=imag&limit=5&offset=0')
        .set('Authorization', `Bearer ${listenerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.tracks.length).toBeGreaterThan(0);
      expect(res.body.data.total).toBe(1);
    });

    it('should retrieve track by ID (200)', async () => {
      const res = await request(app)
        .get(`/api/tracks/${trackId}`)
        .set('Authorization', `Bearer ${listenerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe('Imagine');
    });

    // Update track
    it('should allow artist owner to update track metadata (200)', async () => {
      const res = await request(app)
        .put(`/api/tracks/${trackId}`)
        .set('Authorization', `Bearer ${artistToken}`)
        .send({
          title: 'Imagine (Remastered)'
        });

      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe('Imagine (Remastered)');
    });

    it('should block non-owner from updating track (403)', async () => {
      const res = await request(app)
        .put(`/api/tracks/${trackId}`)
        .set('Authorization', `Bearer ${anotherArtistToken}`)
        .send({
          title: 'Hacked Title'
        });

      expect(res.status).toBe(403);
      expect(res.body.error).toBeDefined();
    });
  });

  describe('4. Playlist Module', () => {
    // Branch 1: Create playlist (happy path)
    it('should allow listeners to create a playlist (201)', async () => {
      const res = await request(app)
        .post('/api/playlists')
        .set('Authorization', `Bearer ${listenerToken}`)
        .send({
          name: 'My Morning Vibes',
          description: 'A chill morning playlist'
        });

      expect(res.status).toBe(201);
      expect(res.body.data).toHaveProperty('id');
      playlistId = res.body.data.id;
    });

    // Add track to playlist (happy path)
    it('should add a track to the playlist (201)', async () => {
      const res = await request(app)
        .post(`/api/playlists/${playlistId}/tracks`)
        .set('Authorization', `Bearer ${listenerToken}`)
        .send({
          trackId
        });

      expect(res.status).toBe(201);
      expect(res.body.data).toHaveProperty('playlistId');
    });

    // Branch 7: Add duplicate track (400)
    it('should prevent adding duplicate track to playlist (400)', async () => {
      const res = await request(app)
        .post(`/api/playlists/${playlistId}/tracks`)
        .set('Authorization', `Bearer ${listenerToken}`)
        .send({
          trackId
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });

    // Branch 6: Access control (Adding to someone else's playlist)
    it('should prevent other users from adding tracks to the playlist (403)', async () => {
      const res = await request(app)
        .post(`/api/playlists/${playlistId}/tracks`)
        .set('Authorization', `Bearer ${artistToken}`)
        .send({
          trackId
        });

      expect(res.status).toBe(403);
    });

    it('should retrieve playlist with all tracks (200)', async () => {
      const res = await request(app)
        .get(`/api/playlists/${playlistId}`)
        .set('Authorization', `Bearer ${listenerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.tracks.length).toBe(1);
      expect(res.body.data.tracks[0].title).toBe('Imagine (Remastered)');
      expect(res.body.data.tracks[0]).toHaveProperty('artist');
    });
  });

  describe('5. Favorite (Likes) Module', () => {
    // Branch 1: Like track (happy path)
    it('should allow users to like a track (201)', async () => {
      const res = await request(app)
        .post(`/api/favorites/${trackId}`)
        .set('Authorization', `Bearer ${listenerToken}`);

      expect(res.status).toBe(201);
      expect(res.body.data).toHaveProperty('userId');
    });

    // Branch 7: Duplicate like (400)
    it('should prevent user from liking the same track twice (400)', async () => {
      const res = await request(app)
        .post(`/api/favorites/${trackId}`)
        .set('Authorization', `Bearer ${listenerToken}`);

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });

    it('should list user favorites (200)', async () => {
      const res = await request(app)
        .get('/api/favorites')
        .set('Authorization', `Bearer ${listenerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(1);
      expect(res.body.data[0].title).toBe('Imagine (Remastered)');
    });

    // Unlike track
    it('should unlike the track (200)', async () => {
      const res = await request(app)
        .delete(`/api/favorites/${trackId}`)
        .set('Authorization', `Bearer ${listenerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveProperty('trackId');
    });

    // Branch 4: Target entity absent
    it('should return 404 when trying to unlike a track not liked (404)', async () => {
      const res = await request(app)
        .delete(`/api/favorites/${trackId}`)
        .set('Authorization', `Bearer ${listenerToken}`);

      expect(res.status).toBe(404);
    });
  });

  describe('6. Track Deletion & Playlist Cleanups', () => {
    // Delete track
    it('should allow artist owner to delete their track (200)', async () => {
      const res = await request(app)
        .delete(`/api/tracks/${trackId}`)
        .set('Authorization', `Bearer ${artistToken}`);

      expect(res.status).toBe(200);
    });

    // Branch 4: Target entity absent
    it('should return 404 when trying to retrieve deleted track (404)', async () => {
      const res = await request(app)
        .get(`/api/tracks/${trackId}`)
        .set('Authorization', `Bearer ${listenerToken}`);

      expect(res.status).toBe(404);
    });
  });
});
