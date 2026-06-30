from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.db.models import Q

from .models import Todos
from .serializers import TodosSerializer


@api_view(['GET', 'POST'])
def todos_list_create(request):

    if request.method == 'GET':
        todos = Todos.objects.all()
        
        search = request.query_params.get('search', None)
        status_filter = request.query_params.get('status', None)
        priority_filter = request.query_params.get('priority', None)
        
        if search and search.strip():
            todos = todos.filter(
                Q(name__icontains=search.strip()) | 
                Q(description__icontains=search.strip()) |
                Q(brand__icontains=search.strip())
            )
        
        if status_filter and status_filter.strip():
            todos = todos.filter(status=status_filter.strip())
        
        if priority_filter and priority_filter.strip():
            todos = todos.filter(priority=priority_filter.strip())

        serializer = TodosSerializer(todos, many=True)
        return Response(serializer.data)

    elif request.method == 'POST':  # ✅ this was missing entirely
        serializer = TodosSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

# GET SINGLE / UPDATE / DELETE
@api_view(['GET', 'PUT', 'DELETE'])
def todo_detail(request, id):

    try:
        todo = Todos.objects.get(id=id)

    except Todos.DoesNotExist:

        return Response(
            {"error": "Todo not found"},
            status=status.HTTP_404_NOT_FOUND
        )

    # GET SINGLE
    if request.method == 'GET':

        serializer = TodosSerializer(todo)

        return Response(serializer.data)

    # UPDATE
    elif request.method == 'PUT':

        serializer = TodosSerializer(
            todo,
            data=request.data
        )

        if serializer.is_valid():

            serializer.save()

            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    # DELETE
    elif request.method == 'DELETE':

        todo.delete()

        return Response(
            {"message": "Todo deleted successfully"},
            status=status.HTTP_204_NO_CONTENT
        )