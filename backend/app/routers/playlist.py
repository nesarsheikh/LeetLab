from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user

from app.models.user import User
from app.models.playlist import Playlist
from app.models.problem import Problem
from app.models.problem_in_playlist import ProblemInPlaylist

from app.schemas.playlist import (
    PlaylistCreate,
    PlaylistUpdate,
    PlaylistResponse,
)

from app.schemas.problem import ProblemResponse

from app.schemas.problem_in_playlist import (
    ProblemInPlaylistCreate,
    ProblemInPlaylistResponse,
)

router = APIRouter(prefix="/playlists", tags=["Playlists"])


# Create a new playlist
@router.post(
    "/",
    response_model=PlaylistResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_playlist(
    playlist_data: PlaylistCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    new_playlist = Playlist(
        user_id=current_user.id,
        name=playlist_data.name,
        description=playlist_data.description,
    )

    db.add(new_playlist)
    db.commit()
    db.refresh(new_playlist)

    return new_playlist


# Get all playlists of the current user
@router.get("/", response_model=list[PlaylistResponse])
def get_my_playlists(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    playlists = (
        db.query(Playlist)
        .filter(Playlist.user_id == current_user.id)
        .order_by(Playlist.created_at.desc())
        .all()
    )

    return playlists


# Get a single playlist by ID
@router.get("/{playlist_id}", response_model=PlaylistResponse)
def get_playlist_by_id(
    playlist_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    playlist = (
        db.query(Playlist)
        .filter(
            Playlist.id == playlist_id,
            Playlist.user_id == current_user.id,
        )
        .first()
    )

    if not playlist:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Playlist not found",
        )

    return playlist


# Update a playlist
@router.put("/{playlist_id}", response_model=PlaylistResponse)
def update_playlist(
    playlist_id: str,
    playlist_data: PlaylistUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    playlist = (
        db.query(Playlist)
        .filter(
            Playlist.id == playlist_id,
            Playlist.user_id == current_user.id,
        )
        .first()
    )

    if not playlist:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Playlist not found",
        )

    update_data = playlist_data.model_dump(exclude_unset=True)

    if not update_data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No update data provided",
        )

    for field, value in update_data.items():
        setattr(playlist, field, value)

    db.commit()
    db.refresh(playlist)

    return playlist


# Add a problem to a playlist
@router.post(
    "/{playlist_id}/problems",
    response_model=ProblemInPlaylistResponse,
    status_code=status.HTTP_201_CREATED,
)
def add_problem_to_playlist(
    playlist_id: str,
    problem_data: ProblemInPlaylistCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    playlist = (
        db.query(Playlist)
        .filter(
            Playlist.id == playlist_id,
            Playlist.user_id == current_user.id,
        )
        .first()
    )

    if not playlist:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Playlist not found",
        )

    problem = db.query(Problem).filter(Problem.id == problem_data.problem_id).first()

    if not problem:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Problem not found",
        )

    existing_record = (
        db.query(ProblemInPlaylist)
        .filter(
            ProblemInPlaylist.playlist_id == playlist_id,
            ProblemInPlaylist.problem_id == problem_data.problem_id,
        )
        .first()
    )

    if existing_record:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Problem already exists in this playlist",
        )

    new_record = ProblemInPlaylist(
        playlist_id=playlist_id,
        problem_id=problem_data.problem_id,
    )

    db.add(new_record)
    db.commit()
    db.refresh(new_record)

    return new_record


# Get complete problem details in a playlist
@router.get(
    "/{playlist_id}/problems",
    response_model=list[ProblemResponse],
)
def get_playlist_problems(
    playlist_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    playlist = (
        db.query(Playlist)
        .filter(
            Playlist.id == playlist_id,
            Playlist.user_id == current_user.id,
        )
        .first()
    )

    if not playlist:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Playlist not found",
        )

    problems = (
        db.query(Problem)
        .join(
            ProblemInPlaylist,
            Problem.id == ProblemInPlaylist.problem_id,
        )
        .filter(ProblemInPlaylist.playlist_id == playlist_id)
        .order_by(ProblemInPlaylist.created_at.desc())
        .all()
    )

    return problems


# Remove a problem from a playlist
@router.delete("/{playlist_id}/problems/{problem_id}")
def remove_problem_from_playlist(
    playlist_id: str,
    problem_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    playlist = (
        db.query(Playlist)
        .filter(
            Playlist.id == playlist_id,
            Playlist.user_id == current_user.id,
        )
        .first()
    )

    if not playlist:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Playlist not found",
        )

    record = (
        db.query(ProblemInPlaylist)
        .filter(
            ProblemInPlaylist.playlist_id == playlist_id,
            ProblemInPlaylist.problem_id == problem_id,
        )
        .first()
    )

    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Problem not found in this playlist",
        )

    db.delete(record)
    db.commit()

    return {"message": "Problem removed from playlist successfully"}


# Delete a playlist
@router.delete("/{playlist_id}")
def delete_playlist(
    playlist_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    playlist = (
        db.query(Playlist)
        .filter(
            Playlist.id == playlist_id,
            Playlist.user_id == current_user.id,
        )
        .first()
    )

    if not playlist:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Playlist not found",
        )

    db.delete(playlist)
    db.commit()

    return {"message": "Playlist deleted successfully"}
